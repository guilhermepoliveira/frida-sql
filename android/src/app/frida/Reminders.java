package app.frida;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.os.Build;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.Random;
import app.frida.sql.R;

/** Lembretes diários de prática: agenda, reagenda e mostra a notificação. */
public class Reminders {
    static final String PREFS = "frida_reminders";
    static final String CHANNEL = "lembretes";
    static final int FLAG_IMMUTABLE = 0x04000000;

    static SharedPreferences p(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }
    static boolean isOn(Context c) { return p(c).getBoolean("on", false); }
    static int hour(Context c) { return p(c).getInt("h", 19); }
    static int minute(Context c) { return p(c).getInt("m", 0); }

    static void save(Context c, boolean on, int h, int m) {
        p(c).edit().putBoolean("on", on).putInt("h", Math.max(0, Math.min(23, h))).putInt("m", Math.max(0, Math.min(59, m))).apply();
        if (on) ensureChannel(c);
        reschedule(c);
    }

    static void saveStudy(Context c, String lastDay, int streak, String name) {
        p(c).edit().putString("last", lastDay == null ? "" : lastDay).putInt("streak", streak).putString("name", name == null ? "" : name).apply();
    }

    static boolean allowed(Context c) {
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) return false;
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 24 && !(Boolean) NotificationManager.class.getMethod("areNotificationsEnabled").invoke(nm)) return false;
            if (Build.VERSION.SDK_INT >= 26) {
                // a pessoa pode ter desligado só o canal "Lembretes de prática"
                Object ch = NotificationManager.class.getMethod("getNotificationChannel", String.class).invoke(nm, CHANNEL);
                if (ch != null && (Integer) ch.getClass().getMethod("getImportance").invoke(ch) == 0) return false;
            }
        } catch (Exception e) { }
        return true;
    }

    static void ensureChannel(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            Class<?> ch = Class.forName("android.app.NotificationChannel");
            Object chan = ch.getConstructor(String.class, CharSequence.class, int.class).newInstance(CHANNEL, "Lembretes de prática", 3);
            ch.getMethod("setDescription", String.class).invoke(chan, "Um lembrete por dia, no horário que você escolheu no Frida.");
            NotificationManager.class.getMethod("createNotificationChannel", ch).invoke(nm, chan);
        } catch (Exception e) { }
    }

    static PendingIntent alarmIntent(Context c) {
        Intent i = new Intent(c, ReminderReceiver.class);
        i.setAction("app.frida.LEMBRETE");
        return PendingIntent.getBroadcast(c, 1, i, PendingIntent.FLAG_UPDATE_CURRENT | FLAG_IMMUTABLE);
    }

    static void reschedule(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = alarmIntent(c);
        am.cancel(pi);
        if (!isOn(c)) return;
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, hour(c));
        cal.set(Calendar.MINUTE, minute(c));
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        if (cal.getTimeInMillis() <= System.currentTimeMillis() + 15000) cal.add(Calendar.DAY_OF_MONTH, 1);
        long t = cal.getTimeInMillis();
        // setAndAllowWhileIdle é inexato: até o Android 11 o sistema pode atrasar o alarme em até 75% do tempo que falta
        // (um lembrete marcado de manhã para as 19h podia chegar de madrugada). O exato não precisa de permissão até o
        // Android 11; no 12+ só se o sistema deixar (lá o inexato atrasa no máximo uma hora).
        boolean exact = Build.VERSION.SDK_INT < 31;
        if (!exact) {
            try { exact = (Boolean) AlarmManager.class.getMethod("canScheduleExactAlarms").invoke(am); } catch (Exception e) { exact = false; }
        }
        try {
            if (exact) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
        } catch (Exception e) {
            try { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi); } catch (Exception e2) { am.set(AlarmManager.RTC_WAKEUP, t, pi); }
        }
    }

    static void saveFreezes(Context c, int n) { p(c).edit().putInt("freezes", n).apply(); }

    static boolean alive(String last, int freezes) {
        if (last == null || last.length() != 10) return false;
        try {
            SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
            long d0 = f.parse(last).getTime(), d1 = f.parse(today()).getTime();
            long diff = Math.round((d1 - d0) / 86400000.0);
            if (diff == 1) return true;
            long miss = diff - 1;
            return diff >= 2 && miss <= 2 && miss <= freezes;
        } catch (Exception e) { return false; }
    }

    static String today() { return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()); }
    static String yesterday() { Calendar y = Calendar.getInstance(); y.add(Calendar.DAY_OF_MONTH, -1); return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(y.getTime()); }

    /** Mostra o lembrete. Se a pessoa já estudou hoje, não incomoda (a não ser no teste). */
    static void show(Context c, boolean force) {
        SharedPreferences sp = p(c);
        if (!force && today().equals(sp.getString("last", ""))) return;
        if (!allowed(c)) return;
        ensureChannel(c);
        // a ofensiva está viva se a última prática foi ontem, ou se os sachês cobrem os dias perdidos (até 2)
        int streak = alive(sp.getString("last", ""), sp.getInt("freezes", 0)) ? sp.getInt("streak", 0) : 0;
        String name = sp.getString("name", "");
        String hi = name.isEmpty() ? "" : name + ", ";
        String[] titles = { "A Frida está faminta… de SQL", "Que barulho foi esse?", "Mosca. Dois metros.", "Só mais um pouquinho", "Hora do seu SELECT diário" };
        String[] texts = {
            hi + "uma lição rapidinha e ela fica satisfeita. Prometo que leva menos de dez minutos.",
            "Era a Frida lembrando da sua prática de hoje. " + (streak > 0 ? "Sua ofensiva de " + streak + (streak == 1 ? " dia" : " dias") + " está esperando." : "Bora começar uma ofensiva?"),
            hi + "tem uma consulta esperando por você. A Frida já está em posição de caça.",
            "Uma lição hoje e a Frida derrete de orgulho." + (streak > 1 ? " Não deixe a ofensiva de " + streak + " dias escapar!" : ""),
            hi + "cinco minutos de SQL por dia e o trabalho com dados fica cada vez mais natural."
        };
        for (int i = 0; i < texts.length; i++) texts[i] = texts[i].substring(0, 1).toUpperCase() + texts[i].substring(1);
        int k = new Random().nextInt(titles.length);
        if (streak >= 3 && new Random().nextBoolean()) k = 1;

        Intent open = new Intent(c, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, 2, open, PendingIntent.FLAG_UPDATE_CURRENT | FLAG_IMMUTABLE);
        Notification.Builder b;
        try {
            b = Build.VERSION.SDK_INT >= 26
                ? (Notification.Builder) Notification.Builder.class.getConstructor(Context.class, String.class).newInstance(c, CHANNEL)
                : new Notification.Builder(c);
        } catch (Exception e) { b = new Notification.Builder(c); }
        Bitmap face = BitmapFactory.decodeResource(c.getResources(), R.drawable.notif_face);
        b.setSmallIcon(R.drawable.ic_stat_paw)
            .setLargeIcon(face)
            .setColor(Color.parseColor("#FF8A5B"))
            .setContentTitle(titles[k])
            .setContentText(texts[k])
            .setStyle(new Notification.BigTextStyle().bigText(texts[k]))
            .setAutoCancel(true)
            .setContentIntent(pi)
            .setCategory(Notification.CATEGORY_REMINDER)
            .setDefaults(Notification.DEFAULT_ALL);
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        nm.notify(1001, b.build());
    }
}
