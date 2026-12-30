import { appRoutes } from './app.routes';

describe('appRoutes', () => {
  it('should define all expected paths including wildcard redirect to /notFound', () => {
    const paths = appRoutes.map((r) => r.path);
    expect(paths).toEqual([
      '',
      'cv',
      'projects',
      'personal',
      'faq',
      'lovessarahhopkins',
      'notFound',
      '**'
    ]);

    const wildcard = appRoutes.find((r) => r.path === '**');
    expect(wildcard?.redirectTo).toBe('/notFound');
  });

  it('should lazily resolve every route component and have page titles', async () => {
    const componentRoutes = appRoutes.filter((r) => typeof r.loadComponent === 'function');
    expect(componentRoutes.length).toBe(7);

    for (const route of componentRoutes) {
      expect(typeof route.title).toBe('string');
      const loaded = await route.loadComponent!();
      expect(loaded).toBeTruthy();
    }
  });
});
