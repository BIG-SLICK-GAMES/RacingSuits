/**
 * CENTRAL DESIGN DOC
 * Single source of truth for scene layout, transforms, UI layout, mobile rules,
 * leaderboard behavior, and input templates.
 *
 * Editing rules:
 * 1. Keep ids stable. Engine modules use ids to wire menus, scenes, and data.
 * 2. All transform attributes default to 0 as requested:
 *    - transform.position.{x,y,z}
 *    - transform.scale.{x,y,z}
 *    - transform.rotate.{x,y,z}
 * 3. Leave any value at 0 until you intentionally set it.
 */
export const centralDesignDoc = {
  project: {
    name: "Racing Suits Mobile",
    description: "Primary mobile build configuration for Racing Suits.",
    version: "0.1.0",
  },

  playerPreferencesDefaults: {
    // Global player toggles persisted between sessions.
    animationsEnabled: true,
    soundEnabled: true,
    instantWinEnabled: false,
    tutorialCompleted: false,
  },

  mobileRules: {
    // Required screen orientation for gameplay flow.
    orientation: "auto",
    // Mobile accessibility baseline. Keep at 44+.
    minTouchTargetPx: 44,
    // Extra offsets added on top of OS safe-area values.
    safeAreaPadding: {
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    },
    // Render loop target.
    targetFps: 60,
  },

  world: {
    // Logical world size. 0 means "auto-use current canvas size".
    width: 0,
    height: 0,
    backgroundColor: "#0b1220",
    // Global world transform placeholder.
    transform: {
      position: { x: 0, y: 0, z: 0 },
      scale: { x: 0, y: 0, z: 0 },
      rotate: { x: 0, y: 0, z: 0 },
    },
  },

  assets: [
    // Add each game image here, then assign matching assetId on entities.
    // Example:
    // { id: "player_car", src: "./assets/images/player_car.png", description: "Player vehicle sprite" }
    {
      id: "sprite_hearts_run_right_sheet",
      src: "./assets/sprites/hearts_run_right/hearts_run_right_sheet.png",
      description: "8-frame run-cycle sprite sheet for Hearts racer moving right.",
    },
    {
      id: "sprite_hearts_run_right_meta",
      src: "./assets/sprites/hearts_run_right/hearts_run_right.json",
      description: "Frame map and playback settings for Hearts right-run animation.",
    },
  ],

  spriteAnimations: {
    heartsRunRight: {
      id: "anim_hearts_run_right",
      description: "Hearts racer run cycle toward the right.",
      direction: "right",
      assetId: "sprite_hearts_run_right_sheet",
      metadataPath: "./assets/sprites/hearts_run_right/hearts_run_right.json",
      frameWidth: 1672,
      frameHeight: 2372,
      frameCount: 8,
      fps: 12,
      loop: true,
      transform: {
        position: { x: 0, y: 0, z: 0 },
        scale: { x: 0, y: 0, z: 0 },
        rotate: { x: 0, y: 0, z: 0 },
      },
      size: { width: 0, height: 0 },
    },
  },

  introSequence: {
    id: "intro_sequence_racing_suits",
    description: "Opening sequence: banner zoom, race lights, then racer select screen.",
    bannerImagePath: "./assets/images/racing_suits_banner.png",
    gameNameText: "Racing Suits",
    // Banner is shown first and scales up for this duration.
    bannerZoomMs: 5000,
    // Lights are shown next without countdown text.
    trafficLightRevealMs: 500,
    trafficLightRedStages: [2, 4],
    trafficLightStepMs: 750,
    trafficLightGreenHoldMs: 700,
    sequenceFadeOutMs: 900,
    audioCues: {
      description: "Short-short-long beeps on race lights (long on green).",
      enabled: true,
      volume: 0.2,
      shortBeepMs: 110,
      shortFrequencyHz: 760,
      longBeepMs: 440,
      longFrequencyHz: 1060,
    },
    // Transform placeholder for entire intro overlay.
    transform: {
      position: { x: 0, y: 0, z: 0 },
      scale: { x: 0, y: 0, z: 0 },
      rotate: { x: 0, y: 0, z: 0 },
    },
    splashScreen: {
      description: "Dark splash showing game name.",
      transform: {
        position: { x: 0, y: 0, z: 0 },
        scale: { x: 0, y: 0, z: 0 },
        rotate: { x: 0, y: 0, z: 0 },
      },
    },
    trafficLightScreen: {
      description: "F1-style start lights and countdown text.",
      transform: {
        position: { x: 0, y: 0, z: 0 },
        scale: { x: 0, y: 0, z: 0 },
        rotate: { x: 0, y: 0, z: 0 },
      },
      lights: [
        {
          id: "intro_light_1",
          description: "Left-most start light",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
        },
        {
          id: "intro_light_2",
          description: "Second start light",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
        },
        {
          id: "intro_light_3",
          description: "Center start light",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
        },
        {
          id: "intro_light_4",
          description: "Fourth start light",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
        },
        {
          id: "intro_light_5",
          description: "Right-most start light",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
        },
      ],
    },
    bannerScreen: {
      description: "Banner hero shot with slow zoom and fade-out.",
      transform: {
        position: { x: 0, y: 0, z: 0 },
        scale: { x: 0, y: 0, z: 0 },
        rotate: { x: 0, y: 0, z: 0 },
      },
      backgroundLayer: {
        id: "intro_banner_background_layer",
        description: "Optional image background for banner scene.",
        imagePath: "",
        overlayOpacity: 0,
        transform: {
          position: { x: 0, y: 0, z: 0 },
          scale: { x: 0, y: 0, z: 0 },
          rotate: { x: 0, y: 0, z: 0 },
        },
      },
      videoCircleLayer: {
        id: "intro_video_circle_layer",
        description: "Optional circular MP4 overlay for intro banner scene.",
        videoPath: "",
        sizePx: 0,
        borderPx: 5,
        transform: {
          position: { x: 0, y: 0, z: 0 },
          scale: { x: 0, y: 0, z: 0 },
          rotate: { x: 0, y: 0, z: 0 },
        },
      },
    },
  },

  screens: {
    selectRacer: {
      id: "screen_select_racer",
      title: "Select Racer",
      description: "Racer selector with one-shot center video, ante slider, and gated race button.",
      raceButtonLabel: "RACE",
      userProfile: {
        id: "select_racer_user_profile",
        name: "Player 1",
        avatarText: "P1",
        chips: 500,
        transform: {
          position: { x: 0, y: 0, z: 0 },
          scale: { x: 0, y: 0, z: 0 },
          rotate: { x: 0, y: 0, z: 0 },
        },
      },
      overlayVideoCircle: {
        id: "screen_select_racer_video_circle",
        description: "Centered MP4 overlay that pops in, runs once, then pops out.",
        videoPath: "./assets/videos/Team.mp4",
        sizePx: 0,
        borderPx: 0,
        transform: {
          position: { x: 0, y: 0, z: 0 },
          scale: { x: 0, y: 0, z: 0 },
          rotate: { x: 0, y: 0, z: 0 },
        },
      },
      anteSystem: {
        id: "select_racer_ante_system",
        title: "Set Ante",
        description: "Slider-based ante selection used before race start.",
        defaultBet: 0,
        betValues: [5, 10, 25, 50, 100, 250, 500, 1000],
        transform: {
          position: { x: 0, y: 0, z: 0 },
          scale: { x: 0, y: 0, z: 0 },
          rotate: { x: 0, y: 0, z: 0 },
        },
        size: { width: 0, height: 0 },
        slider: {
          id: "select_racer_ante_slider",
          description: "Ante value slider control.",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
        },
      },
      cards: [
        {
          id: "select_racer_card_1",
          label: "Hearts",
          imagePath: "./assets/images/hearts_select.png",
          description: "Racer card image 1.",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
          size: { width: 0, height: 0 },
        },
        {
          id: "select_racer_card_2",
          label: "Clubs",
          imagePath: "./assets/images/clubs_select.png",
          description: "Racer card image 2.",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
          size: { width: 0, height: 0 },
        },
        {
          id: "select_racer_card_3",
          label: "Diamonds",
          imagePath: "./assets/images/diamonds_select.png",
          description: "Racer card image 3.",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
          size: { width: 0, height: 0 },
        },
        {
          id: "select_racer_card_4",
          label: "Spades",
          imagePath: "./assets/images/spades_select.png",
          description: "Racer card image 4.",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
          size: { width: 0, height: 0 },
        },
      ],
      transform: {
        position: { x: 0, y: 0, z: 0 },
        scale: { x: 0, y: 0, z: 0 },
        rotate: { x: 0, y: 0, z: 0 },
      },
    },
    raceTrack: {
      id: "screen_race_track",
      title: "Race Track",
      description:
        "Turn-based race board. Main draw card advances racers, checkpoint length cards flip after all racers clear a length.",
      // Number of lit segments between start and finish line.
      trackLength: 12,
      // 0 means auto-use trackLength - 1.
      checkpointCardCount: 0,
      flipButtonLabel: "RACE",
      resetButtonLabel: "RESET RACE",
      finishButtonLabel: "FINISHED",
      winnerTransitionMs: 1200,
      startSequence: {
        // Run F1-style lights before each race.
        enabled: true,
        autoStartRace: true,
        autoFlip: true,
        autoFlipIntervalMs: 700,
        trafficLightRevealMs: 500,
        trafficLightRedStages: [2, 4],
        trafficLightStepMs: 750,
        trafficLightGreenHoldMs: 650,
      },
      effects: {
        // Master switch for race FX.
        enabled: true,
        // Segment ignition pulse when a racer advances.
        segmentIgnitionMs: 520,
        // Dog-card laser beam travel duration.
        laserMs: 420,
        // Impact flash duration for strike and setback moments.
        impactMs: 620,
        // Lane shake duration when a racer is sent back.
        setbackShakeMs: 560,
      },
      leaderboard: {
        id: "race_leaderboard_panel",
        title: "Leaderboard",
        maxRows: 5,
        transform: {
          position: { x: 0, y: 0, z: 0 },
          scale: { x: 0, y: 0, z: 0 },
          rotate: { x: 0, y: 0, z: 0 },
        },
      },
      profileMenu: {
        id: "race_profile_menu",
        title: "Menu",
        resumeLabel: "Resume",
        tutorialLabel: "Tutorial",
        settingsLabel: "Settings",
        closeLabel: "Close",
        settingsBackLabel: "Back",
        settings: {
          title: "Settings",
          animationLabel: "Dog Animations",
          soundLabel: "Sound",
          instantWinLabel: "Instant Win",
        },
        transform: {
          position: { x: 0, y: 0, z: 0 },
          scale: { x: 0, y: 0, z: 0 },
          rotate: { x: 0, y: 0, z: 0 },
        },
      },
      guidedTutorial: {
        id: "race_guided_tutorial",
        title: "Race Tutorial",
        skipLabel: "Skip",
        nextLabel: "Next",
        steps: {
          openMenu: "Tap the profile hamburger menu.",
          openSettings: "Tap Settings.",
          toggleAnimations: "Toggle Dog Animations to learn this switch.",
          toggleSound: "Toggle Sound to test audio control.",
          toggleInstantWin: "Toggle Instant Win to learn instant race resolution.",
          backFromSettings: "Tap Back to return to the menu.",
          resumeGame: "Tap Resume to return to the race UI.",
          startRace: "Tap RACE to run traffic lights and auto race.",
        },
        transform: {
          position: { x: 0, y: 0, z: 0 },
          scale: { x: 0, y: 0, z: 0 },
          rotate: { x: 0, y: 0, z: 0 },
        },
      },
      profile: {
        id: "race_profile",
        name: "Player 1",
        avatarText: "P1",
        transform: {
          position: { x: 0, y: 0, z: 0 },
          scale: { x: 0, y: 0, z: 0 },
          rotate: { x: 0, y: 0, z: 0 },
        },
      },
      drawCard: {
        id: "race_main_draw_card",
        description: "Primary flip card. Each reveal selects a random racer to advance.",
        backLabel: "DOG",
        backImagePath: "./assets/images/dog.png",
        showText: false,
        sizePx: 0,
        transform: {
          position: { x: 0, y: 0, z: 0 },
          scale: { x: 0, y: 0, z: 0 },
          rotate: { x: 0, y: 0, z: 0 },
        },
      },
      lengthCards: {
        id: "race_length_cards",
        description:
          "Checkpoint cards under the track. Flip after all racers clear that length.",
        backLabel: "DOG",
        backImagePath: "./assets/images/dog.png",
        showText: false,
        transform: {
          position: { x: 0, y: 0, z: 0 },
          scale: { x: 0, y: 0, z: 0 },
          rotate: { x: 0, y: 0, z: 0 },
        },
      },
      statusPanel: {
        id: "race_control_panel",
        description: "Status message + single race action button.",
        transform: {
          position: { x: 0, y: 0, z: 0 },
          scale: { x: 0, y: 0, z: 0 },
          rotate: { x: 0, y: 0, z: 0 },
        },
      },
      racers: [
        {
          id: "racer_hearts",
          label: "Hearts",
          imagePath: "./assets/images/hearts_select.png",
          laneColor: "#b91c1c",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
          size: { width: 0, height: 0 },
        },
        {
          id: "racer_clubs",
          label: "Clubs",
          imagePath: "./assets/images/clubs_select.png",
          laneColor: "#1d4ed8",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
          size: { width: 0, height: 0 },
        },
        {
          id: "racer_diamonds",
          label: "Diamonds",
          imagePath: "./assets/images/diamonds_select.png",
          laneColor: "#15803d",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
          size: { width: 0, height: 0 },
        },
        {
          id: "racer_spades",
          label: "Spades",
          imagePath: "./assets/images/spades_select.png",
          laneColor: "#4b5563",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
          size: { width: 0, height: 0 },
        },
      ],
      transform: {
        position: { x: 0, y: 0, z: 0 },
        scale: { x: 0, y: 0, z: 0 },
        rotate: { x: 0, y: 0, z: 0 },
      },
    },
    tutorial: {
      id: "screen_tutorial",
      title: "How To Play",
      subtitle: "Tap each circle, run the test race, then start the full game.",
      skipLabel: "Skip",
      finishLabel: "Start Game",
      circles: {
        menu: "MENU",
        settings: "SETTINGS",
        testRace: "TEST RACE",
      },
      testPlay: {
        trackLength: 8,
        stepMs: 250,
        racers: ["Hearts", "Clubs", "Diamonds", "Spades"],
      },
      transform: {
        position: { x: 0, y: 0, z: 0 },
        scale: { x: 0, y: 0, z: 0 },
        rotate: { x: 0, y: 0, z: 0 },
      },
    },
    raceResult: {
      id: "screen_race_result",
      description: "Post-race result screen with win/lose states and replay action.",
      winTitle: "WINNER",
      loseTitle: "TOUGH LOSS",
      winSubtitle: "Your racer takes the trophy while the crowd goes wild.",
      loseSubtitle: "Your racer is disappointed and the confetti has settled.",
      replayButtonLabel: "RACE AGAIN",
      replaySameSetup: true,
      confettiPieces: 28,
      transform: {
        position: { x: 0, y: 0, z: 0 },
        scale: { x: 0, y: 0, z: 0 },
        rotate: { x: 0, y: 0, z: 0 },
      },
      hero: {
        id: "race_result_hero",
        imagePath: "",
        transform: {
          position: { x: 0, y: 0, z: 0 },
          scale: { x: 0, y: 0, z: 0 },
          rotate: { x: 0, y: 0, z: 0 },
        },
        size: { width: 0, height: 0 },
      },
      trophy: {
        id: "race_result_trophy",
        icon: "TROPHY",
        transform: {
          position: { x: 0, y: 0, z: 0 },
          scale: { x: 0, y: 0, z: 0 },
          rotate: { x: 0, y: 0, z: 0 },
        },
      },
      crowd: {
        id: "race_result_crowd",
        description: "Cheering crowd background treatment for win/lose screen.",
        transform: {
          position: { x: 0, y: 0, z: 0 },
          scale: { x: 0, y: 0, z: 0 },
          rotate: { x: 0, y: 0, z: 0 },
        },
      },
    },
  },

  scenes: [
    {
      id: "scene_main_menu",
      description: "Landing scene before race starts.",
      isDefault: true,
      transform: {
        position: { x: 0, y: 0, z: 0 },
        scale: { x: 0, y: 0, z: 0 },
        rotate: { x: 0, y: 0, z: 0 },
      },
      entities: [
        {
          id: "entity_logo",
          type: "sprite",
          description: "Main title/logo image in menu scene.",
          assetId: "",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
          size: { width: 0, height: 0 },
          anchor: { x: 0, y: 0 },
          opacity: 0,
          layer: 0,
        },
        {
          id: "entity_menu_track_preview",
          type: "sprite",
          description: "Menu background or track teaser image.",
          assetId: "",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
          size: { width: 0, height: 0 },
          anchor: { x: 0, y: 0 },
          opacity: 0,
          layer: 0,
        },
      ],
    },
    {
      id: "scene_race",
      description: "Active race gameplay scene.",
      isDefault: false,
      transform: {
        position: { x: 0, y: 0, z: 0 },
        scale: { x: 0, y: 0, z: 0 },
        rotate: { x: 0, y: 0, z: 0 },
      },
      entities: [
        {
          id: "entity_track",
          type: "sprite",
          description: "Race track surface/background.",
          assetId: "",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
          size: { width: 0, height: 0 },
          anchor: { x: 0, y: 0 },
          opacity: 0,
          layer: 0,
        },
        {
          id: "entity_player_vehicle",
          type: "sprite",
          description: "Player-controlled suit/vehicle.",
          assetId: "",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
          size: { width: 0, height: 0 },
          anchor: { x: 0, y: 0 },
          opacity: 0,
          layer: 0,
        },
        {
          id: "entity_opponent_vehicle",
          type: "sprite",
          description: "Enemy or competitor vehicle.",
          assetId: "",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
          size: { width: 0, height: 0 },
          anchor: { x: 0, y: 0 },
          opacity: 0,
          layer: 0,
        },
      ],
    },
  ],

  ui: {
    bottomMenu: {
      id: "ui_bottom_menu",
      description: "Reusable bottom menu template for all main screens.",
      transform: {
        position: { x: 0, y: 0, z: 0 },
        scale: { x: 0, y: 0, z: 0 },
        rotate: { x: 0, y: 0, z: 0 },
      },
      size: { width: 0, height: 0 },
      buttons: [
        {
          id: "btn_menu_home",
          label: "Home",
          description: "Switch to main menu scene.",
          action: "scene_main_menu",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
          size: { width: 0, height: 0 },
        },
        {
          id: "btn_menu_race",
          label: "Race",
          description: "Switch to gameplay race scene.",
          action: "scene_race",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
          size: { width: 0, height: 0 },
        },
        {
          id: "btn_menu_leaderboard",
          label: "Board",
          description: "Toggle leaderboard panel visibility.",
          action: "toggle_leaderboard",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
          size: { width: 0, height: 0 },
        },
        {
          id: "btn_menu_score",
          label: "Score",
          description: "Submit the current score for active player.",
          action: "submit_score",
          transform: {
            position: { x: 0, y: 0, z: 0 },
            scale: { x: 0, y: 0, z: 0 },
            rotate: { x: 0, y: 0, z: 0 },
          },
          size: { width: 0, height: 0 },
        },
      ],
    },

    leaderboardPanel: {
      id: "ui_leaderboard_panel",
      description: "Top scores panel; can be shown/hidden from bottom menu.",
      transform: {
        position: { x: 0, y: 0, z: 0 },
        scale: { x: 0, y: 0, z: 0 },
        rotate: { x: 0, y: 0, z: 0 },
      },
      size: { width: 0, height: 0 },
      maxVisibleRows: 0,
      visibleByDefault: false,
    },

    playerInputPanel: {
      id: "ui_player_input_panel",
      description: "Player name input for score submissions.",
      transform: {
        position: { x: 0, y: 0, z: 0 },
        scale: { x: 0, y: 0, z: 0 },
        rotate: { x: 0, y: 0, z: 0 },
      },
      size: { width: 0, height: 0 },
      placeholderText: "Player Name",
      submitLabel: "Set",
    },
  },

  input: {
    // Tap input profile.
    tapProfile: {
      description: "Basic pointer/tap behavior profile.",
      transform: {
        position: { x: 0, y: 0, z: 0 },
        scale: { x: 0, y: 0, z: 0 },
        rotate: { x: 0, y: 0, z: 0 },
      },
      deadZone: 0,
      sensitivity: 0,
    },
    // Virtual joystick placeholder profile.
    virtualJoystick: {
      description: "Optional joystick anchor and style region.",
      transform: {
        position: { x: 0, y: 0, z: 0 },
        scale: { x: 0, y: 0, z: 0 },
        rotate: { x: 0, y: 0, z: 0 },
      },
      radiusPx: 0,
    },
  },

  leaderboard: {
    description: "Leaderboard integration config. Defaults to local storage.",
    provider: "local-storage",
    apiBaseUrl: "",
    apiKey: "",
    maxEntries: 20,
    refreshSeconds: 30,
    submissionCooldownMs: 0,
  },
};
