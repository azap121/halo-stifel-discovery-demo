// Seat model for the Stifel discovery session: one prototype, two personas.
// Tom = Associate (senior, accountable for the room). Jaime = Analyst (junior, operates the room).
// QUARTET(P6): calibrate role descriptions and default seat once the named-user telemetry lands.

export type SeatId = 'tom' | 'jaime';

export interface Persona {
  id: SeatId;
  name: string;
  firstName: string;
  initials: string;
  role: string;
}

export const PERSONAS: Record<SeatId, Persona> = {
  tom: {
    id: 'tom',
    name: 'Tom Koula',
    firstName: 'Tom',
    initials: 'TK',
    role: 'Associate · process owner',
  },
  jaime: {
    id: 'jaime',
    name: 'Jaime Bergaz',
    firstName: 'Jaime',
    initials: 'JB',
    role: 'Analyst · room operator',
  },
};

export const DEFAULT_SEAT: SeatId = 'tom';
