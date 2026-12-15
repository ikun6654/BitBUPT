import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { CampusScene } from './scenes/CampusScene';
import { DormScene } from './scenes/DormScene';
import { LibraryScene } from './scenes/LibraryScene';
import { CanteenScene } from './scenes/CanteenScene';

export function createBitBuptGame(parent: HTMLElement): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    backgroundColor: '#2d4a22',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [BootScene, CampusScene, DormScene, LibraryScene, CanteenScene],
  });
}
