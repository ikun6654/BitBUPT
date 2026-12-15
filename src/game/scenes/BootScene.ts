import Phaser from 'phaser';
import { generateShaheTilesetAndSprites } from '../assets/tilesetBuilder';
import { useGameStore } from '../../store/gameStore';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    // 加载 11 座基于实拍图与卫星图定制的高精度真实像素建筑
    this.load.image('real_shahe_south_gate', '/assets/buildings/shahe_south_gate.png?v=2');
    this.load.image('real_shahe_library', '/assets/buildings/shahe_library.png');
    this.load.image('real_shahe_exp_complex', '/assets/buildings/shahe_exp_complex.png');
    this.load.image('real_shahe_pub_teaching', '/assets/buildings/shahe_pub_teaching.png');
    this.load.image('real_shahe_south_canteen', '/assets/buildings/shahe_south_canteen.png');
    this.load.image('real_shahe_activity_center', '/assets/buildings/shahe_activity_center.png');
    this.load.image('real_shahe_dorm_block', '/assets/buildings/shahe_dorm_block.png');
    this.load.image('real_shahe_s123_complex', '/assets/buildings/shahe_s123_complex.png');
    this.load.image('real_shahe_admin', '/assets/buildings/shahe_admin_building.png');
    this.load.image('real_shahe_college', '/assets/buildings/shahe_college_modern.png');
    this.load.image('real_shahe_star_tower', '/assets/buildings/shahe_bupt_star_tower.png');
  }

  create() {
    generateShaheTilesetAndSprites(this);

    const makeWalkAnim = (key: string, tex: string, rate = 8) => {
      if (this.anims.exists(key)) return;
      this.anims.create({
        key,
        frames: [
          { key: tex, frame: 1 },
          { key: tex, frame: 0 },
          { key: tex, frame: 2 },
          { key: tex, frame: 0 },
        ],
        frameRate: rate,
        repeat: -1,
      });
    };

    makeWalkAnim('player_walk', 'char_player', 8);
    makeWalkAnim('student_a_walk', 'student_a', 7);
    makeWalkAnim('student_b_walk', 'student_b', 7);

    if (!this.anims.exists('player_bike')) {
      this.anims.create({
        key: 'player_bike',
        frames: [
          { key: 'char_player_bike', frame: 1 },
          { key: 'char_player_bike', frame: 2 },
        ],
        frameRate: 10,
        repeat: -1,
      });
    }

    if (!this.anims.exists('student_bike_ride')) {
      this.anims.create({
        key: 'student_bike_ride',
        frames: [
          { key: 'student_bike', frame: 1 },
          { key: 'student_bike', frame: 2 },
        ],
        frameRate: 10,
        repeat: -1,
      });
    }

    for (const color of ['orange', 'calico', 'cow', 'tabby', 'white']) {
      const animKey = `cat_anim_${color}`;
      if (!this.anims.exists(animKey)) {
        this.anims.create({
          key: animKey,
          frames: [
            { key: `cat_${color}`, frame: 0 },
            { key: `cat_${color}`, frame: 1 },
          ],
          frameRate: 3,
          repeat: -1,
        });
      }
    }

    for (const wf of ['waterfowl_black_swan', 'waterfowl_white_swan', 'waterfowl_duck']) {
      const animKey = `${wf}_swim`;
      if (!this.anims.exists(animKey)) {
        this.anims.create({
          key: animKey,
          frames: [
            { key: wf, frame: 0 },
            { key: wf, frame: 1 },
          ],
          frameRate: 2.5,
          repeat: -1,
        });
      }
    }

    const startScene = useGameStore.getState().scene;
    if (startScene === 'DormScene') {
      this.scene.start('DormScene', { spawnX: 7, spawnY: 6 });
    } else if (startScene === 'LibraryScene') {
      this.scene.start('LibraryScene');
    } else if (startScene === 'CanteenScene') {
      this.scene.start('CanteenScene');
    } else {
      // 站在真实的弧形北邮沙河南门半圆广场前，迎面踏入国脉路！
      this.scene.start('CampusScene', { spawnX: 100, spawnY: 115 });
    }
  }
}
