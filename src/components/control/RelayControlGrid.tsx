import { useMonitoring } from '../../contexts/MonitoringContext';
import { RelayControl } from './RelayControl';

export function RelayControlGrid() {
  const { relayStates, toggleRelay } = useMonitoring();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {relayStates.map((relay, index) => (
        <RelayControl
          key={relay.id}
          id={relay.id}
          name={relay.name}
          enabled={relay.enabled}
          status={relay.status}
          onToggle={toggleRelay}
          delay={index * 0.1}
        />
      ))}
    </div>
  );
}