// The small picture on the front page.
import { face, PEOPLE } from '../../engines/paint/1/faces.js';
export default ['house', (g, n, S) => { S(g, -30, 6, .56, g => face(g, PEOPLE[0])); S(g, 32, 6, .56, g => face(g, PEOPLE[1])); }];
