import { mockServices } from './mock';
import type { Services } from './types';

/** The single place to swap local mocks for real API services. */
export const services: Services = mockServices;
