package app.frida;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Recebe o alarme diário: mostra o lembrete e agenda o de amanhã. */
public class ReminderReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent intent) {
        try { Reminders.show(c, false); } catch (Exception e) { }
        Reminders.reschedule(c);
    }
}
