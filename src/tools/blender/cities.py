"""What goes in each city's file: (key the map asks for, module, arguments).
Positions and turns come from the map; these are the shapes."""
LONDON_RIVER = dict(pts=[(-.48, .06), (-.2, .1), (.05, 0), (.25, .04), (.48, .02)], w=.07, pool=(.3, .034, .15, .078))
GLASGOW_RIVER = dict(pts=[(-.48, .2), (0, .23), (.48, .2)], w=.08)
PROPS = [('person0', 'props', {}), ('person1', 'props', {}), ('person2', 'props', {}), ('treeRound', 'props', {}), ('treeBig', 'props', {}),
         ('treeCone', 'props', {}), ('bush', 'props', {}), ('bed', 'props', {}), ('bench', 'props', {}), ('boat', 'props', {}), ('car', 'props', {})]
CITIES = {
    'london': [('road', 'props', {'_f': 'road', 'city': 'London'}), ('river', 'props', dict(_f='river', **LONDON_RIVER)),
               ('bigBen', 'bigben', {}), ('tbridge', 'towerbridge', {}),
               ('gothicHall', 'london', {}), ('victoria', 'london', {}), ('wheel', 'london', {}), ('dome', 'london', {}),
               ('gherkin', 'london', {}), ('shard', 'london', {}), ('slim', 'london', {'_f': 'cheesegrater'}), ('slim2', 'london', {'_f': 'walkie'})],
    'glasgow': [('road', 'props', {'_f': 'road', 'city': 'Glasgow'}), ('river', 'props', dict(_f='river', **GLASGOW_RIVER)),
                ('armadillo', 'glasgow', {}), ('fcrane', 'glasgow', {}), ('slim', 'glasgow', {'_f': 'gtower'}), ('hydro', 'glasgow', {}),
                ('goma', 'glasgow', {}), ('wellington', 'glasgow', {}), ('church', 'glasgow', {}), ('hall', 'glasgow', {})],
}
for c in CITIES: CITIES[c] += PROPS
