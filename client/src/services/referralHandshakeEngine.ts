export type ReferralHandshakeState = 'SENT' | 'ACCEPTED' | 'DEPARTED' | 'ARRIVED' | 'LOST';

export interface ReferralHandshakeRecord {
  referralId: string;
  patientName: string;
  patientPhone: string;
  abhaId: string;
  sourceFacility: string;
  receivingFacility: string;
  urgencyLevel: 'RED' | 'ORANGE' | 'YELLOW' | 'GREEN';
  state: ReferralHandshakeState;
  ambulanceId?: string;
  predictedEtaMins: number;
  elapsedMins: number;
  timeoutThresholdMins: number;
  sentTimestamp: string;
  acceptedTimestamp?: string;
  departedTimestamp?: string;
  arrivedTimestamp?: string;
  lostAlertTimestamp?: string;
  followUpAlertMessage?: string;
}

export function createInitialHandshakeRecord(
  referralId: string,
  patientName: string,
  patientPhone: string,
  abhaId: string,
  sourceFacility: string = 'Basaralu Rural PHC',
  receivingFacility: string = 'Mandya Institute of Medical Sciences (MIMS) Hospital',
  urgencyLevel: 'RED' | 'ORANGE' | 'YELLOW' | 'GREEN' = 'RED'
): ReferralHandshakeRecord {
  const predictedEtaMins = urgencyLevel === 'RED' ? 38 : 45;
  const timeoutThresholdMins = predictedEtaMins + 15; // e.g., 38 + 15 = 53 mins

  return {
    referralId,
    patientName,
    patientPhone,
    abhaId,
    sourceFacility,
    receivingFacility,
    urgencyLevel,
    state: 'SENT',
    ambulanceId: 'KA-11-G-1082 (Ambulance #12)',
    predictedEtaMins,
    elapsedMins: 10,
    timeoutThresholdMins,
    sentTimestamp: new Date(Date.now() - 10 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
}

export function updateHandshakeState(
  record: ReferralHandshakeRecord,
  newState: ReferralHandshakeState
): ReferralHandshakeRecord {
  const updated = { ...record, state: newState };
  const timeNowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  switch (newState) {
    case 'ACCEPTED':
      updated.acceptedTimestamp = timeNowStr;
      break;
    case 'DEPARTED':
      updated.departedTimestamp = timeNowStr;
      updated.elapsedMins = 15;
      break;
    case 'ARRIVED':
      updated.arrivedTimestamp = timeNowStr;
      break;
    case 'LOST':
      updated.elapsedMins = 55;
      updated.lostAlertTimestamp = timeNowStr;
      updated.followUpAlertMessage = `FOLLOW-UP ALERT: Patient ${record.patientName} (Ref #${record.referralId}) departed ${record.sourceFacility} with ETA ${record.predictedEtaMins} mins, but hasn't arrived after 55 mins! Emergency frontline worker check dispatched.`;
      break;
  }

  return updated;
}
