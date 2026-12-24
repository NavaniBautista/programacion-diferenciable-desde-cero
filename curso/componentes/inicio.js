// La portada: canicas en el relieve, el juego del principio y el mapa.
import {enciende} from './curso.js';
import {canicas} from './portada.js';
import {jugar} from './juega.js';
import {mapa} from './mapa.js';
const relieve=canicas(),juego=jugar(),plano=mapa();
enciende({},{alPintar(){juego.repinta();plano.repinta();relieve.repinta()},alAvanzar:plano.avanza});
