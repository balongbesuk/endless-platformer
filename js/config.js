/**
     * ============================================================================
     * 1. CONFIG MODULE (js/config.js)
     * Konfigurasi terpusat untuk Physics, World Generation, Scoring, dan Memory.
     * ============================================================================
     */
    const CONFIG = Object.freeze({
      CANVAS_WIDTH: 800,
      CANVAS_HEIGHT: 450,
      FIXED_DT: 1 / 60,
      MAX_SUBSTEPS: 5,

      PHYSICS: {
        GRAVITY: 1450,
        MAX_FALL_SPEED: 720,
        ACCEL_GROUND: 1500,
        ACCEL_AIR: 950,
        FRICTION_GROUND: 1350,
        FRICTION_AIR: 180,
        MAX_WALK_SPEED: 210,
        MAX_RUN_SPEED: 315,
        JUMP_VELOCITY: -520,
        JUMP_CUT_MULTIPLIER: 0.45,
        COYOTE_TIME: 0.11,
        JUMP_BUFFER_TIME: 0.12,
        BOUNCE_VELOCITY: -360,
        KNOCKBACK_X: 220,
        KNOCKBACK_Y: -280,
        INVULNERABLE_TIME: 1.35
      },

      WORLD: {
        GROUND_Y: 380,
        DEATH_Y: 540,
        SEGMENT_WIDTH: 640,
        MIN_BOUND_X: 0,
        ACTIVE_RADIUS_SEGMENTS: 3,      // Segmen aktif di kiri & kanan pemain
        CACHE_RETENTION_SEGMENTS: 18,   // Batas segmen disimpan di memori untuk eksplorasi mundur
        PIXELS_PER_METER: 32,
        SAFE_JUMP_MARGIN: 0.82          // Faktor keamanan validasi lompatan physics
      },

      SCORING: {
        COIN_NORMAL: 10,
        COIN_SPECIAL: 50,
        ENEMY_DEFEAT: 100,
        DISTANCE_MULTIPLIER: 2,         // Poin per meter baru yang berhasil dicapai
        INITIAL_LIVES: 3,
        MAX_LIVES: 5
      },

      POWERUPS: {
        SHIELD_DURATION: 8.0,
        MAGNET_DURATION: 10.0,
        MAGNET_RADIUS: 150
      },

      STORAGE_KEYS: {
        HIGH_SCORE: 'oa_high_score_v1',
        MUTED: 'oa_audio_muted_v1',
        TOTAL_COINS: 'oa_total_coins_v1',
        SKIN: 'oa_selected_skin_v1',
        UNLOCKED_SKINS: 'oa_unlocked_skins_v1',
        UNLOCKED_EMOTES: 'oa_unlocked_emotes_v1',
        UNLOCKED_SKILLS: 'oa_unlocked_skills_v1',
        ACHIEVEMENTS: 'oa_achievements_v1',
        DAILY: 'oa_daily_v1',
        UPGRADES: 'oa_upgrades_v1',
        LEADERBOARD: 'oa_arcade_leaderboard_v1',
        GLOBAL_LEADERBOARD: 'oa_global_leaderboard_v1',
        PLAYER_NAME: 'oa_player_name_v1'
      }
    });

    /**
     * Daftar Pilihan Kostum Karakter
     */
    // Helper pemuatan gambar dengan decoding asinkron agar bebas stutter di canvas
    const loadImage = (src) => {
      const img = new Image();
      img.src = src;
      if (img.decode) img.decode().catch(() => {});
      return img;
    };

    // Pixel Adventure 1 (CC0): per skin 5 strip horizontal, frame 32x32
    const PLAYER_SPRITES = Object.fromEntries(['scout', 'ninja', 'knight', 'retro', 'petani'].map(s => [s,
      Object.fromEntries(['Idle', 'Run', 'Jump', 'Fall', 'Hit', 'DoubleJump', 'WallSlide'].map(k => [k, loadImage(`assets/player/${s}/${k}.png`)]))
    ]));

    // Kenney Pixel Platformer (CC0): tiles.png = tilemap 18px (20 kolom), bg.png = latar, chars.png = karakter/musuh 24px (9 kolom)
    const KENNEY = Object.fromEntries(['tiles', 'bg', 'chars'].map(k => [k, loadImage(`assets/kenney/${k}.png`)]));

    // Aset Pepohonan & Semak Asli 4 Musim (Pixel Art PNG Bergaris Kontur Presisi)
    const TREE_ASSETS = ['spring', 'summer', 'autumn', 'winter'].map(k => ({
      large: loadImage(`assets/scenery/tree_${k}_large.png`),
      small: loadImage(`assets/scenery/tree_${k}_small.png`)
    }));

    // Paket A: autotile 4 musim + parallax berlapis seamless (assets/world/, tile 32px)
    const WORLD_ASSETS = ['spring', 'summer', 'autumn', 'winter'].map(k => ({
      autotile: loadImage(`assets/world/autotile_${k}.png`),
      far: loadImage(`assets/world/parallax_${k}_far.png`),
      mid: loadImage(`assets/world/parallax_${k}_mid.png`)
    }));

    // Musuh chibi (sprite sheet buatan Ilham via ChatGPT, 13 Des 2026)
    const ENEMY_SPRITES = Object.fromEntries(['walker','jumper','flyer','bee','tank','boss'].map(k => [k, loadImage(`assets/enemies/${k}.png`)]));

    const BUSH_ASSETS = ['spring', 'summer', 'autumn', 'winter'].map(k => loadImage(`assets/scenery/bush_${k}.png`));

    // Pixel Adventure 1 (CC0): effects
    const EFFECTS = Object.fromEntries(['collected', 'dust', 'shield_bubble'].map(k => [k, loadImage(`assets/effects/${k}.png`)]));

    // Pixel Adventure 1 (CC0): items & powerups
    const ITEMS = Object.fromEntries([
      'box_idle', 'box_break', 'shield_melon', 'magnet_pineapple', 'life_apple', 'mushroom_super', 'coin', 'gem_red', 'gem_blue', 'key', 'crate', 'platform_left', 'platform_mid', 'platform_right', 'skill_pet'
    ].map(k => [k, loadImage(`assets/items/${k}.png`)]));

    const SKINS_CATALOG = Object.freeze([
      { id: 'scout', name: 'Ninja Frog', price: 0, desc: 'Katak ninja lincah (Bawaan)', color: '#38bdf8' },
      { id: 'ninja', name: 'Mask Dude', price: 500, desc: 'Pria bertopeng bulu warna-warni', color: '#06b6d4' },
      { id: 'knight', name: 'Pink Man', price: 1000, desc: 'Si mungil putih-merah muda yang imut', color: '#facc15' },
      { id: 'retro', name: 'Virtual Guy', price: 1500, desc: 'Sosok biru bergaya digital klasik', color: '#8bac0f' },
      { id: 'petani', name: 'Petani Caping', price: 2000, desc: 'Petani desa bertopi caping, siap panen koin', color: '#22a05a' }
    ]);

    const EMOTES_CATALOG = Object.freeze([
      { id: 'laugh', icon: '😂', name: 'Tertawa', price: 0, desc: 'Tawa santai tanpa beban (Bawaan)' },
      { id: 'cry', icon: '😭', name: 'Menangis', price: 250, desc: 'Apes saat jatuh ke jurang' },
      { id: 'thumbsup', icon: '👍', name: 'Mantap', price: 400, desc: 'Jempol sportivitas & kompak' },
      { id: 'fire', icon: '🔥', name: 'Membara', price: 600, desc: 'Semangat lari kencang' },
      { id: 'panic', icon: '💀', name: 'Tengkorak', price: 800, desc: 'Panik dibidik Bos Titan' },
      { id: 'crown', icon: '👑', name: 'Mahkota', price: 1200, desc: 'Raja skor petualang' }
    ]);

    const SKILLS_CATALOG = Object.freeze([
      { id: 'double_jump', icon: 'assets/items/skill_double.png', name: 'Double Jump', price: 3000, desc: 'Tekan lompat lagi di udara untuk salto kedua. Menyelamatkan dari jurang!', color: '#38bdf8' },
      { id: 'pet_bird', icon: 'assets/items/skill_pet.png', name: 'Burung Pendamping', price: 4000, desc: 'Burung kecil mengikuti dan menarik koin terdekat.', color: '#60c8fa' },
      { id: 'wall_climb', icon: 'assets/items/skill_wall.png', name: 'Wall Climb', price: 2500, desc: 'Nempel & meluncur di dinding tebing, lompat memantul untuk memanjat.', color: '#4ade80' }
    ]);

    const ACHIEVEMENTS = Object.freeze([
      { id: 'dist100', icon: '🏃', name: 'Pemanasan', desc: 'Capai 100 meter', reward: 10 },
      { id: 'dist500', icon: '🌸', name: 'Satu Musim', desc: 'Capai 500 meter', reward: 25 },
      { id: 'dist1000', icon: '🍂', name: 'Dua Musim', desc: 'Capai 1.000 meter', reward: 50 },
      { id: 'dist2000', icon: '❄️', name: 'Empat Musim', desc: 'Capai 2.000 meter', reward: 100 },
      { id: 'coins100', icon: '💰', name: 'Pemburu Koin', desc: 'Kumpulkan 100 koin dalam satu lari', reward: 25 },
      { id: 'skills2', icon: '⚡', name: 'Master Skill', desc: 'Miliki Double Jump + Wall Climb', reward: 50 },
      { id: 'petani', icon: '👒', name: 'Anak Desa', desc: 'Buka skin Petani Caping', reward: 25 }
    ]);

    const DEFAULT_GLOBAL_LEADERBOARD = Object.freeze([
      { id: 'g_1', name: 'ZENITH', score: 12500, timestamp: 1710000000000, region: 'GLOBAL' },
      { id: 'g_2', name: 'SHADOW', score: 9800, timestamp: 1710000000000, region: 'GLOBAL' },
      { id: 'g_3', name: 'NEXUS', score: 7650, timestamp: 1710000000000, region: 'GLOBAL' },
      { id: 'g_4', name: 'PHOENIX', score: 5400, timestamp: 1710000000000, region: 'GLOBAL' },
      { id: 'g_5', name: 'BLAZE', score: 3200, timestamp: 1710000000000, region: 'GLOBAL' }
    ]);

// Global window assignments for direct file:// compatibility
window.CONFIG = CONFIG;
window.loadImage = loadImage;
window.PLAYER_SPRITES = PLAYER_SPRITES;
window.KENNEY = KENNEY;
window.TREE_ASSETS = TREE_ASSETS;
window.BUSH_ASSETS = BUSH_ASSETS;
window.WORLD_ASSETS = WORLD_ASSETS;
window.ENEMY_SPRITES = ENEMY_SPRITES;
window.EFFECTS = EFFECTS;
window.ITEMS = ITEMS;
window.SKINS_CATALOG = SKINS_CATALOG;
window.EMOTES_CATALOG = EMOTES_CATALOG;
window.SKILLS_CATALOG = SKILLS_CATALOG;
window.ACHIEVEMENTS = ACHIEVEMENTS;
window.DEFAULT_GLOBAL_LEADERBOARD = DEFAULT_GLOBAL_LEADERBOARD;
