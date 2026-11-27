import { LevelData, EnvironmentTheme } from '../types';

const themes: EnvironmentTheme[] = ['city', 'coastal', 'countryside', 'mountain', 'forest', 'desert', 'night'];
const densities: ('low' | 'medium' | 'high' | 'extreme')[] = ['low', 'medium', 'high', 'extreme'];

export const ALL_LEVELS: LevelData[] = Array.from({ length: 30 }, (_, index) => {
  const id = index + 1;
  const theme = themes[index % themes.length];
  // Progressive challenging traffic density (faster cars, dense traffic)
  const density: ('low' | 'medium' | 'high' | 'extreme') =
    index === 0 ? 'medium' : index < 4 ? 'high' : 'extreme';
  const targetDistance = 800 + index * 400;
  const targetCoins = 40 + index * 20;
  const targetOvertakes = 8 + index * 4;
  const rewardCoins = 500 + index * 250;
  const timeLimit = index % 2 === 1 ? 55 + index * 8 : undefined;

  return {
    id,
    title: `Level ${id}: ${capitalize(theme)} Rush`,
    description: timeLimit
      ? `Speed Challenge: Drive ${targetDistance}m and overtake ${targetOvertakes} cars within ${timeLimit}s!`
      : `Drive ${targetDistance}m, overtake ${targetOvertakes} vehicles, and collect ${targetCoins} coins.`,
    targetDistance,
    targetCoins,
    targetOvertakes,
    timeLimit,
    rewardCoins,
    theme,
    trafficDensity: density,
  };
});

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
