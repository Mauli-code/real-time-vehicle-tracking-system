import { useEffect } from 'react';
import { AppState } from 'react-native';

import { checkArrivalAlerts } from '../services/arrivalAlerts';

export default function ArrivalAlertMonitor({
  viewingBusId = null
}) {
  useEffect(() => {
    function check() {
      if (AppState.currentState !== 'active') return;

      checkArrivalAlerts(viewingBusId).catch(error => {
        console.log('Alert monitor:', error.message);
      });
    }

    check();

    const timer = setInterval(check, 30000);

    const subscription = AppState.addEventListener(
      'change',
      state => {
        if (state === 'active') check();
      }
    );

    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [viewingBusId]);

  return null;
}
