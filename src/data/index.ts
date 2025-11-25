import { wanderingInnData } from './wanderingInn';
import { SeriesData } from '../types/models';

export const seriesRegistry: Record<string, SeriesData> = {
  'wandering-inn': wanderingInnData
};

export function getSeriesById(id: string): SeriesData | undefined {
  return seriesRegistry[id];
}

export const allSeries: SeriesData[] = Object.values(seriesRegistry);
