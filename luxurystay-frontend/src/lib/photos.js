const unsplash = (id) => `https://images.unsplash.com/${id}?w=1600&q=85&auto=format&fit=crop`;

// Suite entries are keyed by display name
export const PHOTOS = {
  'Deluxe Twin':   unsplash('photo-1737517302831-e7b8a8eaa97c'),
  'Deluxe King':   unsplash('photo-1631049421450-348ccd7f8949'),
  'Junior Suite':  unsplash('photo-1776761603930-e4509e386fbf'),
  'Premier Suite': unsplash('photo-1779942578833-5f00dc79d6d1'),
  'Penthouse':     unsplash('photo-1565623833408-d77e39b88af6'),
  restaurant:      unsplash('photo-1560053608-13721e0d69e8'),
  spa:             unsplash('photo-1761470575018-135c213340eb'),
  lobby:           unsplash('photo-1621293954908-907159247fc8'),
  pool:            unsplash('photo-1439130490301-25e322d88054'),
  garden:          unsplash('photo-1776083928944-f427c6f1f738'),
  courtyard:       unsplash('photo-1775663763945-85771f138fc2'),
};
