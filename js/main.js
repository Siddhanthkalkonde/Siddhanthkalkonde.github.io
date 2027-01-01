/* ==========================================================================
   Siddhanth Kalkonde — Interactive Portfolio JS
   ========================================================================== */

(function () {
  'use strict';

  // The page background now uses the static ASCII portrait in the HTML.

  // ---- Motion preference + Lenis inertia smooth scroll (feature G) ----
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenis = null;

  if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
    try {
      lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
      const lenisRaf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(lenisRaf);
      };
      requestAnimationFrame(lenisRaf);
      document.documentElement.classList.add('lenis-active');
    } catch (e) {
      lenis = null;
      console.warn('Lenis smooth scroll unavailable:', e);
    }
  }

  // ---- Navigation ----
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });

  if (navToggle && navLinks) {
    const closeMenu = () => {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      if (lenis) lenis.start();
    };

    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
      if (lenis) {
        if (isOpen) lenis.stop();
        else lenis.start();
      }
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) closeMenu();
    });
  }

  // ---- Active Nav Link on Scroll ----
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-links a');

  function setActiveNav() {
    let current = '';
    const scrollY = window.pageYOffset;
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 140;
      const sectionHeight = section.offsetHeight;
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });
    navItems.forEach((item) => {
      item.classList.remove('active');
      if (item.getAttribute('href') === `#${current}`) {
        item.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', setActiveNav);
  window.addEventListener('load', setActiveNav);

  // ---- B: terminal HUD readout + scroll progress hairline ----
  const hudStage = document.getElementById('hudStage');
  const hudScroll = document.getElementById('hudScroll');
  const scrollProgressBar = document.getElementById('scrollProgressBar');
  const sectionList = Array.from(sections);
  const pad2 = (n) => String(n).padStart(2, '0');

  function updateHud() {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, Math.round((scrollY / maxScroll) * 100))) : 0;

    if (hudScroll) hudScroll.textContent = `Scroll ${String(pct).padStart(3, '0')}%`;
    if (scrollProgressBar) scrollProgressBar.style.width = pct + '%';

    if (hudStage && sectionList.length) {
      let current = sectionList[0];
      sectionList.forEach((section) => {
        if (scrollY >= section.offsetTop - 140) current = section;
      });
      const idx = sectionList.indexOf(current) + 1;
      const name = (current.id || 'home').toUpperCase().replace(/-/g, ' ');
      hudStage.textContent = `Stage ${pad2(idx)}/${pad2(sectionList.length)} :: ${name}`;
    }
  }

  let hudTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!hudTicking) {
        hudTicking = true;
        requestAnimationFrame(() => {
          updateHud();
          hudTicking = false;
        });
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', updateHud);
  updateHud();

  // ---- Counters ----
  function initCounters() {
    const counters = document.querySelectorAll('.stat-number');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = +entry.target.getAttribute('data-target');
          let current = 0;
          const increment = target / 60;
          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              entry.target.textContent = target;
              clearInterval(timer);
            } else {
              entry.target.textContent = Math.floor(current);
            }
          }, 16);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach((c) => observer.observe(c));
  }
  initCounters();

  // ---- Scroll Reveal ----
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
  );
  revealElements.forEach((el) => revealObserver.observe(el));

  // Interest progress bars
  const progressObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const bar = entry.target.querySelector('.interest-progress-bar');
          if (bar) {
            const width = bar.style.width;
            bar.style.width = '0%';
            setTimeout(() => { bar.style.width = width; }, 100);
          }
          progressObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );
  document.querySelectorAll('.interest-card').forEach((card) =>
    progressObserver.observe(card)
  );

  // ---- Project Filter ----
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      projectCards.forEach((card) => {
        const categories = card.getAttribute('data-category');
        const show = filter === 'all' || categories.includes(filter);
        if (show) {
          card.style.display = 'flex';
          card.classList.remove('active');
          card.style.opacity = 0;
          card.style.transform = 'translateY(30px)';
          requestAnimationFrame(() => {
            card.classList.add('active');
            card.style.opacity = '';
            card.style.transform = '';
          });
        } else {
          card.style.display = 'none';
        }
      });

      // A: resync the sticky preview to the first visible card
      const firstVisible = Array.prototype.findIndex.call(projectCards, (c) => c.style.display !== 'none');
      if (firstVisible > -1 && previewState && setPreview) {
        previewState.active = -1;
        setPreview(firstVisible);
      }
    });
  });

  // ---- A: sticky project showcase preview pane ----
  const projectPreview = document.getElementById('projectPreview');
  const previewFramesEl = document.getElementById('previewFrames');
  const previewFrameEl = document.getElementById('previewFrame');
  const previewTitleEl = document.getElementById('previewTitle');
  const previewState = projectPreview && previewFramesEl ? { total: projectCards.length, active: -1, frames: [] } : null;

  function setPreview(index) {
    if (!previewState || index < 0 || index >= previewState.total || index === previewState.active) return;
    previewState.active = index;
    previewState.frames.forEach((frame, i) => frame.classList.toggle('is-on', i === index));
    projectCards.forEach((card, i) => card.classList.toggle('is-preview', i === index));
    const title = projectCards[index].querySelector('.project-title');
    if (previewFrameEl) previewFrameEl.textContent = `Frame ${pad2(index + 1)}/${pad2(previewState.total)}`;
    if (previewTitleEl) previewTitleEl.textContent = title ? title.textContent.trim() : '';
  }

  if (previewState) {
    projectCards.forEach((card) => {
      const img = card.querySelector('.project-img-wrap img');
      const src = img ? img.getAttribute('src') : '';
      let frame;
      if (src && src.indexOf('data:') !== 0) {
        frame = document.createElement('img');
        frame.src = src;
        frame.alt = '';
        frame.loading = 'lazy';
        frame.addEventListener('error', () => frame.remove());
      } else {
        frame = document.createElement('div');
        frame.className = 'preview-blank';
      }
      previewFramesEl.appendChild(frame);
      previewState.frames.push(frame);
    });

    if ('IntersectionObserver' in window) {
      const previewObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const idx = Array.prototype.indexOf.call(projectCards, entry.target);
              if (idx > -1) setPreview(idx);
            }
          });
        },
        { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
      );
      projectCards.forEach((card) => previewObserver.observe(card));
    }

    setPreview(0);
  }

  // ---- Project Modal Data ----
  const projectData = {
    1: {
      title: 'Autonomous Agriculture Bot — Vineyard Disease Detection',
      category: 'Robotics · Machine Learning · Computer Vision',
      status: 'In Progress',
      statusClass: 'status-inprogress',
      imageId: 'proj1Img',
      description:
        'A Jetson Orin Nano-based autonomous robot designed for vineyard disease detection. It uses a thermal ML dataset to identify plant health issues in real time and incorporates a Microwave Microbial Detection (MMD) subsystem for subsurface analysis. The project targets real-world agricultural deployment through the MIT ADT Mini Project initiative.',
      details: [
        { label: 'Platform', value: 'Jetson Orin Nano' },
        { label: 'Sensors', value: 'Thermal Camera, MMD Subsystem' },
        { label: 'Framework', value: 'ROS2, Python' },
        { label: 'Vision', value: 'Custom ML model, Thermal Imaging' },
        { label: 'Deployment', value: 'Edge AI, Real-time inference' },
        { label: 'Status', value: 'In Progress' }
      ],
      tech: ['Jetson Orin Nano', 'Thermal Imaging', 'ML', 'MMD Subsystem', 'ROS2', 'Python'],
      highlights: [
        'Autonomous navigation through vineyard rows',
        'Thermal-based disease classification',
        'Microwave Microbial Detection integration',
        'Edge deployment on Jetson Orin Nano',
        'ROS2-based robot control stack'
      ]
    },
    2: {
      title: 'Distributed Embedded Monitoring System',
      category: 'Embedded Systems · Sensor Fusion',
      status: 'Completed',
      statusClass: 'status-completed',
      imageId: 'proj2Img',
      description:
        'A distributed embedded monitoring system where an ESP32 sensor node transmits six-channel binary UART packets to a Raspberry Pi dashboard running on an ILI9341 TFT display. It monitors ultrasonic distance, gas, smoke, temperature, voltage, and RPM with an animated PIL gauge UI featuring EMA smoothing and system log overlay.',
      details: [
        { label: 'MCU', value: 'ESP32' },
        { label: 'Dashboard', value: 'Raspberry Pi + ILI9341 TFT' },
        { label: 'Protocol', value: 'UART Binary (6-channel)' },
        { label: 'Sensors', value: 'Distance, Gas, Smoke, Temp, Voltage, RPM' },
        { label: 'UI', value: 'Python PIL with EMA smoothing' },
        { label: 'Status', value: 'Completed' }
      ],
      tech: ['ESP32', 'Raspberry Pi', 'ILI9341 TFT', 'UART', 'Python / PIL'],
      highlights: [
        'Six-channel real-time sensor monitoring',
        'Binary UART protocol for efficiency',
        'Animated gauge UI with EMA smoothing',
        'System log overlay for diagnostics',
        'Full hardware-to-dashboard integration'
      ]
    },
    3: {
      title: 'Embedded Flight Controller for Rocket',
      category: 'Aerospace · Firmware',
      status: 'Completed',
      statusClass: 'status-completed',
      imageId: 'proj3Img',
      description:
        'A custom embedded flight controller designed and programmed for a small-scale rocket. It handles sensor acquisition, stabilisation logic, and actuation with custom firmware built for real-time reliability under high-vibration launch conditions.',
      details: [
        { label: 'Firmware', value: 'Embedded C / C++' },
        { label: 'Sensors', value: 'IMU, Sensor Fusion' },
        { label: 'Control', value: 'Real-time stabilisation' },
        { label: 'Actuation', value: 'Servo / Motor control' },
        { label: 'Environment', value: 'High-vibration launch conditions' },
        { label: 'Status', value: 'Completed' }
      ],
      tech: ['Embedded C/C++', 'IMU / Sensor Fusion', 'Real-time Firmware', 'Actuation Control'],
      highlights: [
        'Custom real-time flight control firmware',
        'IMU-based sensor fusion',
        'Stabilisation under high vibration',
        'Reliable actuation for flight surfaces',
        'Built for time-critical launch scenarios'
      ]
    },
    4: {
      title: 'Swerve Drive Module — ABU Robocon',
      category: 'Robotics · Drive Systems',
      status: 'Completed',
      statusClass: 'status-completed',
      imageId: 'proj4Img',
      description:
        'A full swerve drive module for Team Volta\'s ABU Robocon competition robot using DDS <115 hub motor. Led sponsorship acquisition and mechanical integration for MIT ADT\'s international Robocon campaign.',
      details: [
        { label: 'Drive', value: 'Swerve Drive Module' },
        { label: 'Motor', value: 'DDS <115 Hub Motor' },
        { label: 'Competition', value: 'ABU Robocon' },
        { label: 'Role', value: 'Sponsorship & Mechanical Integration' },
        { label: 'Team', value: 'Team Volta, MIT ADT' },
        { label: 'Status', value: 'Completed' }
      ],
      tech: ['DDS <115 Hub Motor', 'Swerve Drive', 'ABU Robocon', 'Embedded Control'],
      highlights: [
        'Full swerve drive mechanical design',
        'High-torque DDS hub motor integration',
        'Sponsorship acquisition & management',
        'International competition deployment',
        'Team leadership & coordination'
      ]
    },
    5: {
      title: 'Plant Disease Detection — Custom ML Model',
      category: 'Machine Learning · Agriculture',
      status: 'Completed',
      statusClass: 'status-completed',
      imageId: 'proj5Img',
      description:
        'A custom machine learning model trained on a self-curated plant disease dataset for real-time disease classification. Covers the end-to-end pipeline from data collection and labelling to model training and inference deployment.',
      details: [
        { label: 'Model', value: 'Custom ML / CNN' },
        { label: 'Dataset', value: 'Self-curated plant disease images' },
        { label: 'Pipeline', value: 'Collection → Labelling → Training → Inference' },
        { label: 'Language', value: 'Python' },
        { label: 'Domain', value: 'Computer Vision, Agriculture' },
        { label: 'Status', value: 'Completed' }
      ],
      tech: ['Python', 'Custom Dataset', 'ML Training', 'Computer Vision'],
      highlights: [
        'Self-curated disease image dataset',
        'End-to-end ML pipeline',
        'Real-time classification inference',
        'Agriculture-focused computer vision',
        'Deployment-ready model'
      ]
    },
    6: {
      title: 'Custom ESP32 Development Board',
      category: 'PCB Design · IoT',
      status: 'Completed',
      statusClass: 'status-completed',
      imageId: 'proj6Img',
      description:
        'A custom ESP32 development board designed and manufactured with DIY PCB fabrication. Includes full schematic capture, PCB layout, and bring-up — purpose-built for rapid embedded prototyping.',
      details: [
        { label: 'MCU', value: 'ESP32' },
        { label: 'Tool', value: 'KiCad' },
        { label: 'Process', value: 'Schematic → Layout → Fabrication → Bring-up' },
        { label: 'Firmware', value: 'Embedded C' },
        { label: 'Application', value: 'Rapid embedded prototyping' },
        { label: 'Status', value: 'Completed' }
      ],
      tech: ['ESP32', 'KiCad', 'DIY Fabrication', 'Embedded C'],
      highlights: [
        'Full schematic capture in KiCad',
        'Custom PCB layout and routing',
        'DIY fabrication and bring-up',
        'Embedded C firmware',
        'Rapid prototyping platform'
      ]
    },
    7: {
      title: 'Custom Raspberry Pi CM5 Carrier Board',
      category: 'PCB Design · Embedded · IoT',
      status: 'Completed',
      statusClass: 'status-completed',
      imageId: 'proj7Img',
      description:
        'Custom carrier board for the Raspberry Pi Compute Module 5 featuring power delivery, IO expansion, camera and display interfaces, and embedded peripherals. Designed in KiCad with DFM considerations for rapid prototyping and production deployment.',
      details: [
        { label: 'Platform', value: 'Raspberry Pi CM5' },
        { label: 'Design Tool', value: 'KiCad' },
        { label: 'Interfaces', value: 'CSI, DSI, USB, GPIO, Ethernet' },
        { label: 'Power', value: 'Custom PMIC, Multi-rail delivery' },
        { label: 'Application', value: 'Rapid prototyping, Embedded IoT' },
        { label: 'Status', value: 'Completed' }
      ],
      tech: ['Raspberry Pi CM5', 'KiCad', 'PCB Design', 'Embedded C', 'Power Electronics'],
      highlights: [
        'Custom CM5 carrier board design',
        'Multi-rail power delivery system',
        'Camera and display interface support',
        'IO expansion headers',
        'DFM-optimized PCB layout'
      ]
    },
    8: {
      title: 'TSAL System for F1 Cars',
      category: 'Automotive · Embedded · Aerospace',
      status: 'Completed',
      statusClass: 'status-completed',
      imageId: 'proj8Img',
      description:
        'Tractive System Active Light (TSAL) safety system for Formula-style electric vehicles. Provides high-voltage status indication with fail-safe LED signaling, CAN bus communication, and automotive-grade reliability for high-voltage tractive systems.',
      details: [
        { label: 'System', value: 'TSAL / High Voltage Safety' },
        { label: 'Interface', value: 'CAN Bus' },
        { label: 'Indicators', value: 'Fail-safe LED status lights' },
        { label: 'Compliance', value: 'EV safety standards' },
        { label: 'Application', value: 'F1 / Formula Electric Vehicles' },
        { label: 'Status', value: 'Completed' }
      ],
      tech: ['Embedded C', 'CAN Bus', 'Automotive Safety', 'LED Signaling', 'High Voltage Systems'],
      highlights: [
        'High-voltage active light indication',
        'Fail-safe LED status signaling',
        'CAN bus integration for vehicle network',
        'Automotive-grade reliability design',
        'EV tractive system safety compliance'
      ]
    },
    9: {
      title: 'Custom NFC Cards',
      category: 'Embedded · IoT · PCB Design',
      status: 'Completed',
      statusClass: 'status-completed',
      imageId: 'proj9Img',
      description:
        'Custom NFC/RFID smart cards with integrated antenna design, secure element integration, and custom enclosure. Designed for access control, contactless data exchange, and secure authentication applications.',
      details: [
        { label: 'Technology', value: 'NFC / RFID 13.56 MHz' },
        { label: 'Chip', value: 'NXP Secure Element' },
        { label: 'Antenna', value: 'Custom loop antenna design' },
        { label: 'Application', value: 'Access Control, Data Exchange' },
        { label: 'Form Factor', value: 'Standard smart card size' },
        { label: 'Status', value: 'Completed' }
      ],
      tech: ['NFC', 'RFID', 'NXP', 'Antenna Design', 'IoT'],
      highlights: [
        'Custom NFC antenna design',
        'Secure element integration',
        'Contactless data exchange',
        'Access control applications',
        'Compact card form factor'
      ]
    },
    10: {
      title: 'FOC Sensors for Motor Control',
      category: 'Embedded · Motor Control',
      status: 'Completed',
      statusClass: 'status-completed',
      imageId: 'proj10Img',
      description:
        'Field Oriented Control (FOC) sensor suite for precision motor control. Includes current sensors, position encoders, and Hall effect sensors enabling smooth, efficient BLDC and PMSM motor operation with real-time feedback.',
      details: [
        { label: 'Sensors', value: 'Current, Position, Hall Effect' },
        { label: 'Control', value: 'Field Oriented Control (FOC)' },
        { label: 'Motors', value: 'BLDC / PMSM' },
        { label: 'Interface', value: 'Analog / Digital feedback' },
        { label: 'Application', value: 'Precision motor drives' },
        { label: 'Status', value: 'Completed' }
      ],
      tech: ['FOC', 'Current Sensors', 'Encoders', 'Hall Sensors', 'Motor Control'],
      highlights: [
        'Field Oriented Control implementation',
        'Multi-sensor feedback fusion',
        'Precision current sensing',
        'Position and Hall effect sensing',
        'Smooth, efficient motor operation'
      ]
    },
    11: {
      title: 'Custom Electronic Speed Controllers (ESCs)',
      category: 'Embedded · Power Electronics · Motor Control',
      status: 'Completed',
      statusClass: 'status-completed',
      imageId: 'proj11Img',
      description:
        'Custom ESC design for BLDC and PMSM motors featuring MOSFET gate drivers, current sensing, and PWM control. Optimized for robotics and drone applications with telemetry feedback and over-current protection.',
      details: [
        { label: 'Power Stage', value: 'MOSFET H-Bridge' },
        { label: 'Control', value: 'PWM / FOC' },
        { label: 'Sensing', value: 'Current & Voltage feedback' },
        { label: 'Communication', value: 'Telemetry feedback' },
        { label: 'Application', value: 'Robotics, Drones, EVs' },
        { label: 'Status', value: 'Completed' }
      ],
      tech: ['ESC', 'MOSFET', 'PWM', 'BLDC', 'Power Electronics'],
      highlights: [
        'Custom ESC architecture',
        'MOSFET gate driver design',
        'Current sensing and protection',
        'PWM motor control',
        'Telemetry feedback system'
      ]
    },
    12: {
      title: 'Custom Motor Driver Boards',
      category: 'Embedded · Power Electronics',
      status: 'Completed',
      statusClass: 'status-completed',
      imageId: 'proj12Img',
      description:
        'Custom motor driver boards for brushed and brushless DC motors. Features H-bridge topology, MOSFET gate drivers, current limiting, over-temperature protection, and compact PCB form factor for embedded applications.',
      details: [
        { label: 'Topology', value: 'H-Bridge / Half-Bridge' },
        { label: 'Drivers', value: 'MOSFET Gate Drivers' },
        { label: 'Protection', value: 'Over-current, Over-temperature' },
        { label: 'Motors', value: 'Brushed DC / BLDC' },
        { label: 'Application', value: 'Embedded motion systems' },
        { label: 'Status', value: 'Completed' }
      ],
      tech: ['Motor Drivers', 'H-Bridge', 'Gate Drivers', 'Power Electronics'],
      highlights: [
        'H-bridge motor driver design',
        'MOSFET gate driving circuitry',
        'Over-current protection',
        'Thermal management',
        'Compact PCB form factor'
      ]
    },
    13: {
      title: 'LLM Built from Scratch',
      category: 'Machine Learning · Applied AI',
      status: 'Completed',
      statusClass: 'status-completed',
      imageId: 'proj13Img',
      description:
        'A large language model built completely from scratch — no pretrained checkpoints, no borrowed weights. The architecture and training pipeline were derived from first-principles mathematics, with custom weights produced by training the model entirely on a local PC. Once trained, the model was packaged and self-hosted on Vercel as a live, queryable endpoint.',
      details: [
        { label: 'Approach', value: 'Built from scratch — no pretrained weights' },
        { label: 'Weights', value: 'Custom, derived from pure mathematics' },
        { label: 'Training', value: 'Fully local on a personal workstation' },
        { label: 'Pipeline', value: 'First-principles math, hand-derived updates' },
        { label: 'Deployment', value: 'Self-hosted on Vercel' },
        { label: 'Status', value: 'Completed' }
      ],
      tech: ['From-Scratch LLM', 'Custom Weights', 'Pure Mathematics', 'Local Training', 'Vercel'],
      highlights: [
        'Model architecture and training loop implemented from first principles',
        'Custom weights trained from scratch — zero pretrained checkpoints',
        'Math-first derivation of the learning pipeline',
        'Entire training run performed locally on this PC',
        'Self-hosted as a live service on Vercel'
      ]
    },
    14: {
      title: 'FlyWire Connectome → Differential Bot',
      category: 'Robotics · Connectomics · Neuromorphic',
      status: 'In Progress',
      statusClass: 'status-inprogress',
      imageId: 'proj14Img',
      description:
        'An experimental research pipeline that takes the FlyWire connectome — the complete synaptic wiring diagram of the adult fruit fly brain — and uses its neural circuit structure to drive a differential-drive robot. The work explores how real connectome graphs can be mapped onto locomotion and steering decisions, translating circuit-level neuroscience into motor commands for a two-wheel differential platform.',
      details: [
        { label: 'Data Source', value: 'FlyWire adult Drosophila brain connectome' },
        { label: 'Platform', value: 'Differential-drive robot' },
        { label: 'Domain', value: 'Connectomics / neuromorphic control' },
        { label: 'Mapping', value: 'Synaptic graph → motor commands' },
        { label: 'Focus', value: 'Locomotion & steering from circuit structure' },
        { label: 'Status', value: 'Experimental — in active research' }
      ],
      tech: ['FlyWire Connectome', 'Drosophila Brain', 'Differential Drive', 'Neuromorphic Control'],
      highlights: [
        'Wiring a real fruit-fly brain connectome to physical hardware',
        'Synaptic graph translated into motor-control signals',
        'Differential-drive steering driven by neural circuit models',
        'Neuromorphic control research on a live robot platform',
        'Experimental work, actively iterating'
      ]
    }
  };

  // ---- Project Modal ----
  const modalOverlay = document.getElementById('projectModal');
  const modalContent = document.getElementById('modalContent');

  window.openProjectModal = function (id) {
    const p = projectData[id];
    if (!p || !modalOverlay || !modalContent) return;

    const techBadges = p.tech.map(t => `<span>${t}</span>`).join('');
    const detailsItems = p.details.map(d => `
      <li><strong>${d.label}:</strong> ${d.value}</li>
    `).join('');
    const highlightsItems = p.highlights.map(h => `<li>${h}</li>`).join('');

    modalContent.innerHTML = `
      <div class="project-modal-header">
        <div class="project-modal-thumb">
          <div id="modalImgWrap" style="position:relative;width:100%;height:200px;overflow:hidden;border-radius:var(--radius);background:var(--surface);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;">
            <img id="modalImg" src="data:," alt="${p.title}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none'; this.parentElement.querySelector('.modal-img-fallback').style.display='flex';" />
            <div class="modal-img-fallback" style="display:none;color:var(--text-muted);font-size:48px;">
              <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg>
            </div>
          </div>
          <span class="project-badge ${p.statusClass}" style="position:absolute;top:12px;left:12px;z-index:10;">${p.status}</span>
        </div>
        <div class="project-modal-info">
          <span class="project-cat">${p.category}</span>
          <h2 style="font-size:1.75rem;font-weight:800;margin:8px 0 4px;">${p.title}</h2>
          <div class="modal-tech" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;">
            ${techBadges}
          </div>
        </div>
      </div>
      <p style="color:var(--text-dim);line-height:1.8;margin-bottom:24px;">${p.description}</p>
      <div class="modal-details">
        <div class="detail-group">
          <h4 style="font-size:1rem;font-weight:700;margin-bottom:12px;color:var(--accent);">Key Details</h4>
          <ul>${detailsItems}</ul>
        </div>
        <div class="detail-group">
          <h4 style="font-size:1rem;font-weight:700;margin-bottom:12px;color:var(--accent);">Project Highlights</h4>
          <ul>${highlightsItems}</ul>
        </div>
      </div>
      <div style="display:flex;gap:12px;">
        <a href="#contact" class="btn btn-primary btn-full">Discuss This Project</a>
        <button class="btn btn-outline btn-full" onclick="closeProjectModal()">Close</button>
      </div>
    `;

    const modalImg = document.getElementById('modalImg');
    if (modalImg && p.imageId) {
      const src = document.getElementById(p.imageId)?.src || '';
      if (src) modalImg.src = src;
    }

    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  window.closeProjectModal = function () {
    if (modalOverlay) {
      modalOverlay.classList.remove('open');
      document.body.style.overflow = '';
    }
  };

  if (modalOverlay) {
    const modalClose = modalOverlay.querySelector('.modal-close');
    if (modalClose) modalClose.addEventListener('click', closeProjectModal);
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeProjectModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('open')) {
      closeProjectModal();
    }
  });

  // ---- Inline SVG Icon System ----
  const ICON_PATHS = {
    cpu: 'M17 2L17 6H15L12 3L9 6H7L7 2L5 6L3 6L3 10L5 10L5 14L3 14L3 18L5 18L5 22L7 22L7 18L9 18L9 14L11 14L11 18L13 18L13 22L15 22L15 18L17 18L17 14L19 14L19 10L17 10L17 6H19L22 2Z',
    layout: 'M3 3h18v2H3V3zm0 22h18v2H3V25zm0-12h18v2H3V13zm0 4h18v2H3V17z',
    code: 'M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 21v-2a4 4 0 00-4-4H3a4 4 0 00-4 4v2M9 3H5a4 4 0 00-4 4v2a4 4 0 004 4h4a4 4 0 004-4V5a4 4 0 00-4-4zm7 18a4 4 0 00-4 4H5a4 4 0 01-4-4V5a4 4 0 014-4h12a4 4 0 014 4v2a4 4 0 01-4 4h-4',
    'git-branch': 'M18 18v3a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3m4-6v3m0 0V9a6 6 0 01-6-6V3m6 6v3a2 2 0 01-2 2H9a2 2 0 01-2-2V9a6 6 0 016-6v3m-6 0v3a2 2 0 002 2V9a2 2 0 002-2zm0-3V3m0 0v6',
    layers: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
    'map-pin': 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z',
    calendar: 'M16 2v4M8 2v4M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2zM3 10h18',
    'bar-chart-2': 'M18 3v16M6 17v6M12 11v13M3 7v16',
    zap: 'M13 2L3 14h9l-1 8 10-12h9l1-8',
    send: 'M15.55 5.55L19 22l-6-6-7-3-3-7-3-7-3-3-6-6L22 19l-3.45-3.45',
    sun: 'M12 3c1.118 0 2.045.436 2.78 1.168a1 1 0 11-1.56 1.28A10 10 0 002 12c0 5.523 4.477 10 10 10s10-4.477 10-10a1 1 0 112 0c0 6.075-4.925 11-11 11S1 18.075 1 12c0-1.646.41-3.18 1.09-4.48a1 1 0 111.56-1.28A10 10 0 0012 3z',
    'arrow-right': 'M5 12h14M12 5l7 7-7 7',
    monitor: 'M9 18H5a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v11a2 2 0 01-2 2H9zM9 9a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1h2a1 1 0 001-1z',
    maximize: 'M8 3H5a2 2 0 00-2 2v3m18 0V5a2 2 0 00-2-2h-3m3 16h3a2 2 0 002-2v-3m-3 3v3a2 2 0 002 2h3m-3-11.25a3.25 3.25 0 01-3.25 3.25H8M21 10a3.25 3.25 0 00-3.25-3.25V8m-7 11.25H8a3.25 3.25 0 01-3.25-3.25V15m0 0a3.25 3.25 0 013.25-3.25H13m-9 0V10m0 0a3.25 3.25 0 013.25-3.25h7m-7 0V7a3.25 3.25 0 013.25-3.25h7',
    'credit-card': 'M12 20V9l7-4 4 4v11M3 10h18a1 1 0 011 1v7a1 1 0 01-1 1H3a1 1 0 01-1-1v-7a1 1 0 011-1z',
    settings: 'M20.59 13.41l-2.3-2.3a5 5 0 00-7.07 0L13.2 9.17a5 5 0 00-7.07 0l-2.3 2.3a5 5 0 000 7.07l2.3 2.3a5 5 0 007.07 0l2.3-2.3a5 5 0 000-7.07zM15 13a3 3 0 11-6 0 3 3 0 016 0z',
    x: 'M18 6L6 18M6 6l12 12',
    'check-circle': 'M22 11.08V12a10 10 0 11-5.93-9.14M22 4H1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h21c1.1 0 2-.9 2 2V6c0-1.1-.9-2-2-2z',
    mail: 'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zm0 2L12 10l8-4v8L12 14l-8-4z',
    phone: 'M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.63A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 011.45-.45c1.08.06 2.04.34 2.81.7 1.73.98 2.97 2.5 3.52 4.36a19.6 19.6 0 01-.25 3.73v3',
    users: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 21v-2a4 4 0 00-4-4H3a4 4 0 00-4 4v2M9 3H5a4 4 0 00-4 4v2a4 4 0 004 4h4a4 4 0 004-4V5a4 4 0 00-4-4zm7 18a4 4 0 00-4 4H5a4 4 0 01-4-4V5a4 4 0 014-4h12a4 4 0 014 4v2a4 4 0 01-4 4h-4',
    linkedin: 'M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268H15v-9c0-1.31-.27-2.59-1.12-3.49 0-2.17 0-4.31-3.3-4.31s-3.3 2.14-3.3 4.31v9h-3v-11c0-1.31-.27-2.59-1.12-3.49 0-2.17 0-4.31-3.3-4.31s-3.3 2.14-3.3 4.31v11h-3v-9c0-2.17 0-4.31 3.3-4.31s3.3 2.14 3.3 4.31v9.817c0-.788.001-1.573.012-2.357 0-2.17 0-4.31 3.3-4.31s3.3 2.14 3.3 4.31v9z',
    github: 'M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.2 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.195-1.552 3.2-1.23 3.2-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.797 24 17.3 24 12.297c0-6.627-5.373-12-12-12'
  };

  function renderIcons() {
    document.querySelectorAll('[data-feather]').forEach(el => {
      const name = el.getAttribute('data-feather');
      const path = ICON_PATHS[name];
      if (!path) return;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('width', el.offsetWidth || 18);
      svg.setAttribute('height', el.offsetHeight || 18);
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '2');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
      const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      pathEl.setAttribute('d', path);
      svg.appendChild(pathEl);
      el.parentNode.replaceChild(svg, el);
    });
  }

  renderIcons();

  // ---- Charts ----
  if (typeof Chart !== 'undefined') {
    const chartFactories = {};
    const chartInstances = {};

    chartFactories.workPieChart = function () {
      // Work Areas Pie Chart
      const pieCtx = document.getElementById('workPieChart');
      if (pieCtx) {
        chartInstances.workPieChart = new Chart(pieCtx, {
          type: 'doughnut',
          data: {
            labels: ['Embedded Systems', 'Robotics', 'PCB Design', 'Machine Learning', 'Firmware & IoT'],
            datasets: [{
              data: [35, 25, 20, 12, 8],
              backgroundColor: ['#333333', '#555555', '#777777', '#999999', '#bbbbbb'],
              borderWidth: 0,
              hoverOffset: 20,
              cutout: '75%'
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: 'rgba(15, 21, 36, 0.9)',
                titleColor: '#fff',
                bodyColor: '#cbd5e1',
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1,
                cornerRadius: 8,
                padding: 10,
                displayColors: false,
                callbacks: {
                  label: (ctx) => `${ctx.label}: ${ctx.parsed}%`
                }
              }
            },
            animation: {
              animateRotate: true,
              animateScale: true,
              duration: 1500
            }
          }
        });
      }
    };

    chartFactories.interestBarChart = function () {
      // Interests Bar Chart
      const barCtx = document.getElementById('interestBarChart');
      if (barCtx) {
        chartInstances.interestBarChart = new Chart(barCtx, {
          type: 'bar',
          data: {
            labels: ['Autonomous Nav', 'Embedded ML', 'Flight Systems', 'Agri-Tech'],
            datasets: [{
              label: 'Interest Level',
              data: [90, 85, 80, 75],
              backgroundColor: ['#777777', '#999999', '#bbbbbb', '#dddddd'],
              borderRadius: 6,
              barThickness: 40,
              maxBarThickness: 40
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            padding: { left: 90, right: 20, top: 20, bottom: 20 },
            indexAxis: 'y',
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: 'rgba(15, 21, 36, 0.9)',
                titleColor: '#fff',
                bodyColor: '#cbd5e1',
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1,
                cornerRadius: 8,
                padding: 10,
                displayColors: false,
                callbacks: {
                  label: (ctx) => `${ctx.parsed.x}%`
                }
              }
            },
            scales: {
              x: {
                beginAtZero: true,
                max: 100,
                grid: { color: 'rgba(255,255,255,0.05)' },
                ticks: { color: '#64748b', font: { size: 11 } }
              },
              y: {
                grid: { display: false },
                ticks: { color: '#cbd5e1', font: { size: 12, weight: '600' } }
              }
            },
            animation: {
              duration: 1500,
              easing: 'easeOutQuart'
            }
          }
        });
      }
    };

    chartFactories.skillsRadarChart = function () {
      // Skills Radar Chart
      const radarCtx = document.getElementById('skillsRadarChart');
      if (radarCtx) {
        chartInstances.skillsRadarChart = new Chart(radarCtx, {
          type: 'radar',
          data: {
            labels: ['PCB Design', 'Embedded C/C++', 'Python', 'ROS2', 'Machine Learning', 'Firmware', 'Team Leadership'],
            datasets: [{
              label: 'Proficiency',
              data: [88, 85, 80, 75, 70, 82, 78],
              fill: true,
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              borderColor: '#888888',
              pointBackgroundColor: '#888888',
              pointBorderColor: '#fff',
              pointHoverBackgroundColor: '#fff',
              pointHoverBorderColor: '#888888',
              borderWidth: 2,
              pointRadius: 4,
              pointHoverRadius: 6
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: 'rgba(15, 21, 36, 0.9)',
                titleColor: '#fff',
                bodyColor: '#cbd5e1',
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1,
                cornerRadius: 8,
                padding: 10,
                displayColors: false,
                callbacks: {
                  label: (ctx) => `${ctx.parsed.r}%`
                }
              }
            },
            scales: {
              r: {
                beginAtZero: true,
                max: 100,
                ticks: { display: false },
                grid: { color: 'rgba(255,255,255,0.08)' },
                angleLines: { color: 'rgba(255,255,255,0.08)' },
                pointLabels: { color: '#cbd5e1', font: { size: 11, weight: '600' } }
              }
            },
            animation: {
              duration: 1500,
              easing: 'easeOutQuart'
            }
          }
        });
      }
    };

    // I: create each chart only when it scrolls into view
    const chartCanvases = Object.keys(chartFactories)
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const makeChart = (canvas) => {
      const factory = chartFactories[canvas.id];
      if (!factory || chartInstances[canvas.id]) return;
      try {
        factory();
      } catch (e) {
        console.error(`${canvas.id} chart error:`, e);
      }
    };

    const destroyChart = (canvas) => {
      const instance = chartInstances[canvas.id];
      if (!instance) return;
      try {
        instance.destroy();
      } catch (e) {
        /* instance already gone */
      }
      delete chartInstances[canvas.id];
    };

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      chartCanvases.forEach((canvas) => makeChart(canvas));
    } else {
      // Re-create + re-animate each chart every time it re-enters the viewport
      const chartObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) makeChart(entry.target);
            else destroyChart(entry.target);
          });
        },
        { threshold: 0 }
      );
      chartCanvases.forEach((canvas) => chartObserver.observe(canvas));
    }
  } else {
    console.warn('Chart.js not loaded - charts will not display');
  }

  // ---- Smooth scroll for anchor links ----
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        if (lenis) {
          lenis.scrollTo(target, { offset: -80, duration: 1.3 });
        } else {
          window.scrollTo({
            top: target.offsetTop - 80,
            behavior: prefersReducedMotion ? 'auto' : 'smooth'
          });
        }
      }
    });
  });

})();

