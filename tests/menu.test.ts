import { filterMenu, type MenuQuery } from '@/features/menu/menuLogic';
import { mockMenuItems } from '@/mocks/menu';

const codes = (query: Partial<MenuQuery>) =>
  filterMenu(mockMenuItems, { mealType: 'LUNCH', filter: 'all', vegOnly: false, search: '', ...query }).map(
    (item) => item.code,
  );

describe('demo menu', () => {
  it('has thirty dishes with unique IDs and codes and whole-paise prices', () => {
    expect(mockMenuItems).toHaveLength(30);
    expect(new Set(mockMenuItems.map((item) => item.id)).size).toBe(30);
    expect(new Set(mockMenuItems.map((item) => item.code)).size).toBe(30);
    expect(mockMenuItems.every((item) => Number.isInteger(item.pricePaise) && item.pricePaise > 0)).toBe(true);
  });
});

describe('meal filtering', () => {
  it('hides dinner-only dishes at lunch', () => {
    const lunch = codes({ mealType: 'LUNCH' });
    expect(lunch).toContain('VM01');
    expect(lunch).toContain('CB01');
    for (const code of ['CG01', 'PR01', 'BN01', 'GN01', 'CH01', 'CFR01', 'VFR01', 'CN01', 'VN01']) {
      expect(lunch).not.toContain(code);
    }
  });

  it('hides lunch-only dishes at dinner', () => {
    const dinner = codes({ mealType: 'DINNER' });
    expect(dinner).toContain('PR01');
    for (const code of ['VM01', 'NVM01', 'CR01', 'LR01']) expect(dinner).not.toContain(code);
  });
});

describe('search and filters', () => {
  it('finds every biryani from a partial, any-case query', () => {
    expect(codes({ search: 'bir' }).sort()).toEqual(['CB01', 'EB01', 'MB01', 'VB01']);
    expect(codes({ search: 'BIR' })).toHaveLength(4);
  });

  it('matches codes, aliases and prefixes of several words', () => {
    expect(codes({ search: 'cb01' })).toEqual(['CB01']);
    expect(codes({ search: 'thayir' })).toEqual(['CR01']);
    expect(codes({ search: 'pan but' })[0]).toBe('PBM01');
  });

  it('returns nothing for unknown text', () => {
    expect(codes({ search: 'sushi' })).toEqual([]);
  });

  it('combines category, popular and veg filters', () => {
    expect(codes({ filter: 'biryani', vegOnly: true })).toEqual(['VB01']);
    expect(codes({ filter: 'popular' })).toContain('LJ01');
    expect(codes({ filter: 'popular' })).not.toContain('WB01');
  });
});
