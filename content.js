/* =====================================================================
   CONTENT FILE: edit this file to update your website.
   ---------------------------------------------------------------------
   Rules that keep the page working:
   1. Every item is inside { } and items are separated by commas.
   2. Text goes inside double quotes "like this". If you need a double
      quote inside the text, write \" instead.
   3. To add an item, copy an existing block { ... }, paste it next to
      it, and change the text. To remove one, delete its whole block.
   4. Fields marked "optional" can be deleted or left as "".
   5. After saving, upload this file to GitHub. The site updates in
      about a minute. Counts and filter buttons update by themselves.
   ===================================================================== */

window.SITE = {

  /* ---------------- ABOUT (top of the page) ---------------- */
  profile: {
    name: "Md. Abul Basar Roky",
    roleLine: "Mechatronics engineer, RUET\nApplication Specialist, Kranti Robotics",
    greeting: "Hiii!!!",                // the speech bubble beside your photo; "" hides it
    photo: "img/portrait.webp",         // a cut-out with a transparent background (PNG or WebP)
    headline: "Intelligent robotic systems that perceive, learn and act safely alongside people.",
    highlight: ["perceive", "learn", "act safely"],   // words in the headline that light up in turn
    /* the three pictures under the headline: each sweeps from "image" into a live simulation.
       widget uses the same names as the project animations. The first tile is the large one. */
    heroTiles: [
      { widget: "hospital", image: "img/projects/hospital-ward.jpg", title: "HospitalNav-v1", text: "Culture-aware navigation, under review" },
      { widget: "probe", image: "img/projects/probe-lab.jpg", title: "PROBE", text: "" },
      { widget: "leg", image: "img/projects/capleg-render.jpg", title: "CapLeg", text: "", fit: "contain" }
    ],
    intro: "From hospital service robots and small drones to a powered prosthesis and industrial cobots, I work on the whole loop: sensing, estimation, decision-making and control.",
    education: "B.Sc. Mechatronics Engineering, RUET (2020 to 2025), CGPA 3.57/4.00 · Dhaka, Bangladesh",
    tags: ["Safe navigation", "Reinforcement learning", "State estimation", "UAVs", "Assistive robotics", "Physical AI", "ROS 2"],
    email: "m.a.basar.mte@gmail.com",
    location: "Dhaka, Bangladesh (UTC+6)",
    links: [
      { label: "GitHub",       url: "https://github.com/Basar-mte" },
      { label: "LinkedIn",     url: "https://www.linkedin.com/in/md-abul-basar-roky/" },
      { label: "ResearchGate", url: "https://www.researchgate.net/profile/Mdabul-Roky" }
    ],
    diagramCaption: "How my robots work: every project closes the same loop from sensing to action. Click a robot to see its loop."
  },

  /* ---------------- THE ANIMATED LOOP AT THE TOP ----------------
     stages: the five boxes around the loop (keep five).
     platforms: one robot per entry; "steps" gives the text for each
     of the five stages, in the same order. Keep each step short
     (about 30 characters). "draw" picks the picture in the middle:
     "service", "quadrotor", "leg" or "cobot".                       */
  loop: {
    stages: ["Perceive", "Estimate", "Decide", "Control", "Act"],
    platforms: [
      { name: "Hospital service robot", project: "HospitalNav-v1", draw: "service",
        steps: ["48-ray LiDAR, people tracker", "AMCL localisation", "Priced route + RL driver", "Swept-path safety filter", "Ackermann drive"] },
      { name: "Nano-quadrotor", project: "PROBE · self-calibrating drone", draw: "quadrotor",
        steps: ["IMU + optic flow", "UKF and Kalman estimators", "Heading-probing rule", "PID + online calibration", "Four rotors"] },
      { name: "Powered prosthesis", project: "CapLeg", draw: "leg",
        steps: ["Thigh IMU angle", "Gait-phase estimate", "Phase-based joint reference", "Impedance control", "Capstan knee and ankle"] },
      { name: "Collaborative robot", project: "Kranti Robotics", draw: "cobot",
        steps: ["Camera, hand landmarks", "Pose mapping", "Teleoperation, VLA models", "Motion control", "Cobot arm + gripper"] }
    ]
  },

  /* ---------------- CV ----------------
     To update: replace the PDF and the two page pictures in the cv folder. */
  cv: {
    file: "cv/Md_Abul_Basar_Roky_CV.pdf",
    pages: ["cv/cv-page-1.jpg", "cv/cv-page-2.jpg"],
    note: "Two pages, December 2026. Click a page to read it at full size."
  },

  /* ---------------- NEWS (newest first) ----------------
     date: any text, for example "Dec 2026"                      */
  news: [
    { date: "Dec 2026", text: "Three manuscripts are now under review: hospital navigation at IEEE Transactions on Automation Science and Engineering, nano-quadrotor dead reckoning at Aerospace Science and Technology, and legged locomotion (co-author) at Engineering Applications of Artificial Intelligence." },
    { date: "Dec 2026", text: "Submitted a scoping review on radical-pair magnetoreception and engineered sensing to the Journal of the Royal Society Interface." },
    { date: "Nov 2026", text: "Released HospitalNav-v1 2.0.0: benchmark, trained models, ROS 2 package and real-robot trial logs.", link: "https://github.com/Basar-mte/HospitalNav-v1" },
    { date: "Oct 2026", text: "Ran the simulation-trained driver, unchanged, on a small car-like robot: 8 of 9 feasibility trials reached the goal." },
    { date: "Oct 2026", text: "Released CapLeg v1.0.0, an open, 3D-printable powered knee and ankle prosthesis (designed and simulated).", link: "https://github.com/Basar-mte/CapLeg" },
    { date: "2026",     text: "Paper on gait recognition under occlusion accepted at IEEE CSDE 2026." },
    { date: "Aug 2025", text: "Joined Kranti Robotics, Dhaka, as an Application Specialist." },
    { date: "Jul 2025", text: "Completed my B.Sc. in Mechatronics Engineering at RUET." },
    { date: "May 2025", text: "First-authored systematic review published in Artificial Intelligence in Health.", link: "https://doi.org/10.36922/aih.7170" }
  ],

  /* ---------------- RESEARCH INTERESTS ---------------- */
  research: {
    summary: "Intelligent systems that perceive, learn and act in complex physical environments.",
    areas: ["Physical AI", "Vision-language-action models", "Digital twins", "Reinforcement learning", "UAVs", "Robotics", "Robotics in power systems", "Assistive technologies", "Medical AI", "Control systems"],
    themes: [
      { title: "Safe, culture-aware navigation", text: "Service robots in crowded hospitals: priced route planning, learned and residual drivers, and a swept-path filter that vetoes contact. Next: resisting cyber attacks.", tools: "HospitalNav-v1 · ROS 2 · SAC" },
      { title: "Estimation and control for small aerial robots", text: "When does turning on purpose cut dead-reckoning drift? How fast can a drone re-learn itself after a fault?", tools: "PROBE · UKF · Kalman + CUSUM" },
      { title: "Assistive and wearable robotics", text: "An open, 3D-printable powered knee and ankle prosthesis, safer gait-phase estimates after sensor dropouts, and recognising gait when people block each other.", tools: "CapLeg · MuJoCo · MediaPipe" },
      { title: "Physical AI in industrial cells", text: "Cobots, grippers, machine vision and conveyors integrated to spec; teleoperation; current work on VLA models and motion control.", tools: "Kranti Robotics · Isaac Sim" }
    ]
  },

  /* ---------------- PUBLICATIONS ----------------
     status must be one of: "Published", "Accepted", "Under review", "Submitted", "In preparation"
     The filter buttons and counts are made from these.            */
  publications: [
    { status: "Published", year: "2025",
      title: "Advancing embryo selection in artificial intelligence-assisted reproductive technologies: A systematic review",
      authors: "Roky, M. A. B., Ray, A. S., & Saad, A. M.",
      venue: "Artificial Intelligence in Health, 2(3), 1–23",
      note: "First author. PRISMA-based systematic review.",
      link: "https://doi.org/10.36922/aih.7170", linkText: "DOI" },
    { status: "Accepted", year: "2026",
      title: "Hybrid reconstruction approaches for occluded regions in multi-person gait recognition",
      authors: "Roky, M. A. B., et al.",
      venue: "11th IEEE Asia-Pacific Conference on Computer Science and Data Engineering (IEEE CSDE 2026)",
      note: "Accepted for publication. Grew out of my undergraduate thesis.",
      link: "https://www.researchgate.net/publication/420018394_Hybrid_Reconstruction_Approaches_for_Occluded_Regions_in_Multi-Person_Gait_Recognition", linkText: "ResearchGate" },
    { status: "Under review", year: "2026",
      title: "A Hierarchical Price-and-Veto Framework for Culture-Aware Autonomous Navigation of Service Robots in Crowded Hospitals: Benchmarking and Experimental Validation",
      authors: "Roky, M. A. B., Rahman, M. M., Sardar, M. A., Sarker, S. K., Yan, B., & Das, S. K.",
      venue: "IEEE Transactions on Automation Science and Engineering",
      note: "First and corresponding author.",
      link: "https://github.com/Basar-mte/HospitalNav-v1", linkText: "Code and data" },
    { status: "Under review", year: "2026",
      title: "Optimal Heading Modulation for GPS-Denied Nano-Quadrotor Dead Reckoning during Optic-Flow Dropouts",
      authors: "Roky, M. A. B., et al.", venue: "Aerospace Science and Technology", note: "First author. Simulation study.",
      link: "https://github.com/Basar-mte/PROBE-Heading-Modulation", linkText: "Code" },
    { status: "Under review", year: "2026",
      title: "Safe Learned Locomotion for Legged Robots Under Battery and DC-Bus Constraints: A Barrier-Based Power Filter",
      authors: "Tonmoy, M. R., et al.", venue: "Engineering Applications of Artificial Intelligence", note: "Co-author.",
      link: "https://github.com/musfiqurtonmoy/bus-aware-safe-locomotion", linkText: "Code" },
    { status: "Submitted", year: "2026",
      title: "From Radical-Pair Magnetoreception to Engineered Sensing: A Scoping Review of Quantum Biology, Translation, and Artificial Intelligence",
      authors: "Roky, M. A. B., et al.", venue: "Journal of the Royal Society Interface", note: "First author. Scoping review." }
  ],

  /* ---------------- FEATURED RESEARCH ---------------- */
  featured: {
    title: "HospitalNav-v1: the planner, not the reward, kept the robot out of the prayer room",
    paper: "\"A Hierarchical Price-and-Veto Framework for Culture-Aware Autonomous Navigation of Service Robots in Crowded Hospitals: Benchmarking and Experimental Validation\". First and corresponding author; under review at IEEE Transactions on Automation Science and Engineering.",
    repo: "https://github.com/Basar-mte/HospitalNav-v1",
    problem: "Public hospitals in Bangladesh are crowded: patients on floor mattresses and corridor beds, family attendants walking in groups, wheelchairs, a prayer room that matters most at the five daily prayers, separate male and female wards. Navigation benchmarks are not modelled on places like this, and a service robot trained on reward alone has no clear way to respect them.",
    built: "An open Gymnasium benchmark modelled on data from Dhaka Medical College Hospital and Rajshahi Medical College Hospital, with two 40 × 30 m floor tiers, crowds of four kinds of people moving under a social force model, and five delivery tasks with deadlines. On top of it, a three-level stack: each cultural norm carries a posted price per metre in a route planner a hospital can edit, a local driver follows the route, and a swept-path filter vetoes any motion that would touch a person.",
    facts: [
      { value: "96", label: "training runs, paired statistics" },
      { value: "42,500", label: "filtered benchmark episodes with no contact" },
      { value: "480", label: "Gazebo runs with ROS 2 Jazzy" },
      { value: "8 of 9", label: "real-robot feasibility trials reached the goal" }
    ],
    charts: [
      { title: "Success on the walled tier, with and without the route planner", max: 100, bars: [
        { label: "SAC-CARS, no planner", value: 48.2, text: "48.2%" },
        { label: "SAC-CARS + planner", value: 80.4, text: "80.4%", highlight: true },
        { label: "Social force, no planner", value: 58.2, text: "58.2%" },
        { label: "Social force + planner", value: 95.4, text: "95.4%", highlight: true } ] },
      { title: "Cultural violation rate on urgent runs whose shortest route crosses the prayer room", max: 0.09, bars: [
        { label: "Geometric planner", value: 0.081, text: "0.080 to 0.081" },
        { label: "Cultural planner", value: 0.003, text: "0.001 to 0.003", highlight: true } ] }
    ],
    chartNote: "Swapping the reward moved this rate by at most 0.002; swapping the planner moved it by about 0.08. With the filter, a residual SAC correction on a tuned social-force driver reached 99.4% success over 1,500 episodes. In Gazebo, culture-blind drivers went more than 1 m into the prayer room in 62 of 62 successful runs; culture-aware ones in 4 of 118.",
    gallery: [
      { src: "img/projects/hospital-gazebo.jpg", caption: "The Gazebo hospital world built for the 480-run study (gz-sim, ROS 2 Jazzy)." },
      { src: "img/projects/hospital-prayer-routes.jpg", caption: "Routes in Gazebo during prayer time: culture-aware (blue) and culture-blind (orange)." },
      { src: "img/projects/hospital-tiers.jpg", caption: "The benchmark's two 40 × 30 m floors: an open ward floor and a walled ward." }
    ],
    hardwareNote: "On 30 October 2026 I ran the simulation-trained residual driver, with unchanged weights, on a small car-like robot in an apartment laid out as a small hospital. It reached the goal in 8 of 9 feasibility trials, 6 of them without help, and each failure it met became a fix the benchmark never needed. These are single-day trials on one route: they show the stack can run on hardware, not a hardware success rate. A stakeholder-guided, staged deployment is the next step."
  },

  /* ---------------- PROJECTS ----------------
     category: one or more of the names below, separated by commas.
     The filter buttons are made from whatever categories you use.
       "Navigation and learning", "Aerial robotics", "Assistive and wearable",
       "Computer vision", "Industrial automation"
     status: a short badge, for example "Simulation", "Team project"
     wide:   optional, true makes the card span the full row
     widget: which animation to show at the top of the card. One of:
             "hospital", "probe", "selfcal", "leg", "gait", "agri",
             "teleop", "cell", "dqn". Leave it out for no animation.
     image:  optional, a photo instead of an animation, e.g. "img/capleg.jpg"
     gallery: optional real images shown under the card; click opens them
              full size. Put the files in img/projects/.
              { src: "img/projects/name.jpg", caption: "What it shows" }
     flow:   the steps from sensor to actuator. Start a step with "!" to
             colour it as the key step.                                  */
  projects: [
    /* ---- current work: "current: true" puts a card in the Current work section.
       Delete that line when the study is finished and the card moves to Projects. ---- */
    { title: "When the Signals Return: Safer Re-Entry of Gait-Phase Estimators After Sensor Dropouts in Powered Prostheses", category: "Assistive and wearable", status: "In progress", widget: "reentry",
      current: true,
      meta: "Research on CapLeg, the prosthesis I designed",
      summary: "A powered knee and ankle need to know where the wearer is in the gait cycle. When the IMU signals drop out and then come back, the phase estimate can re-enter wrongly and command the wrong torque. I am studying how to make that return safer.",
      results: [],
      flow: ["thigh, shank and foot IMUs, load cell, joint encoders", "IMU signals drop out: a gap policy takes over", "!state conditioning during the gap", "!signals return: re-entry windup analysis, set-membership learning, reset suspension", "gait phase", "impedance law of knee and ankle", "joint motor torque control"],
      limits: "Work in progress. The 3D view runs a toy phase estimator to show the problem; it is not the study's method or its results. CapLeg has been designed and simulated, not worn.",
      links: [["CapLeg repository", "https://github.com/Basar-mte/CapLeg"]],
      gallery: [ { src: "img/projects/capleg-reentry-system.jpg", caption: "System overview: dropout and return in the prosthesis controller.", fit: "contain" } ] },

    { title: "HospitalNav-v2: Cyber Attack and Mitigation on Culture-Aware Hospital Robot Navigation", category: "Navigation and learning", status: "In progress", widget: "attack",
      current: true,
      meta: "Follows HospitalNav-v1",
      summary: "HospitalNav-v1 gave a service robot routes that respect the prayer room and the people around it. The next question is what happens when someone attacks that navigation: how a cyber attack changes the robot's culture-aware behaviour, and how to detect and mitigate it.",
      results: [],
      flow: ["HospitalNav-v1 benchmark and navigation stack", "!cyber attack on the navigation stack", "!mitigation", "culture-aware navigation that stays safe"],
      limits: "Work in progress. The 3D view is a concept sketch. Methods and results will be added here when they are ready.",
      links: [["HospitalNav-v1 repository", "https://github.com/Basar-mte/HospitalNav-v1"]] },

    { title: "HospitalNav-v1 navigation stack", category: "Navigation and learning", status: "Under review", widget: "hospital", wide: true,
      meta: "2026 · first author · ROS 2, Gazebo, Stable-Baselines3",
      summary: "An open hospital benchmark and a planner, driver and filter stack for a car-like service robot. The structure did the work the learning was expected to do.",
      results: [["48.2% to 80.4%", "success with planner"], ["0", "contacts in 42,500 filtered episodes"], ["99.4%", "residual driver with filter"]],
      flow: ["48-ray LiDAR + five nearest people", "price table, editable by the hospital", "Dijkstra route on the priced grid", "SAC / residual SAC driver at 10 Hz", "!swept-path filter: veto if contact", "Ackermann steering + speed"],
      limits: "Real-robot evidence is nine feasibility trials (8 of 9 reached, 6 without help), not a success rate.",
      links: [["Repository", "https://github.com/Basar-mte/HospitalNav-v1"]],
      gallery: [
        { src: "img/projects/hospital-gazebo.jpg", caption: "The Gazebo hospital world: wards, the prayer room and a crowded corridor." },
        { src: "img/projects/hospital-prayer-routes.jpg", caption: "Gazebo routes: culture-aware drivers go around the prayer room, culture-blind ones cut through it." },
        { src: "img/projects/hospital-tiers.jpg", caption: "The benchmark's two 40 × 30 m floors: an open ward floor and a walled ward." } ] },

    { title: "PROBE: heading probing for nano-quadrotor dead reckoning", category: "Aerial robotics", status: "Under review",
      meta: "Simulation study · first author · Python, MuJoCo", widget: "probe",
      summary: "When optic flow drops out over a textureless floor, a palm-sized quadrotor dead-reckons from its IMU and drifts. I asked when deliberately changing heading reduces that drift, and when it is worth its cost.",
      results: [["UKF", "carrying position mattered most"], ["EuRoC", "public flight data replayed"]],
      flow: ["IMU, optic flow (with dropouts), height", "14- and 16-state UKF", "!heading dither or carousel rule", "constrained SAC-Lagrangian residual", "geometric controller"],
      limits: "Simulation study. The only real flight data is a public dataset recorded by others, replayed offline. Turning helped by averaging out body-fixed errors, not by adding information; my first explanation failed its own prediction test.",
      links: [["Repository", "https://github.com/Basar-mte/PROBE-Heading-Modulation"]],
      gallery: [
        { src: "img/projects/probe-lab.jpg", caption: "Photoreal render of a simulated flight in the lab scene (Blender, Crazyflie mesh)." },
        { src: "img/projects/probe-forest.jpg", caption: "The same kind of simulated flight in the forest scene." },
        { src: "img/projects/probe-overview.jpg", caption: "Study overview: sensing, estimation, heading actuation and the turn decision." } ] },

    { title: "Self-calibrating drone", category: "Aerial robotics", status: "Simulation", widget: "selfcal",
      meta: "Sole author · NumPy, PyTorch, all from scratch",
      summary: "A simulated quadrotor that notices when its model of itself stops fitting (a payload, a weak motor, rising wind), re-estimates itself and keeps flying.",
      results: [["4 to 6 cm", "RMS goal error, all six fault scenarios"], ["0.68 s", "median convergence after a fault"]],
      flow: ["IMU + position", "Kalman filter: thrust gain, wind force, fault torque", "!CUSUM change detector resets uncertainty", "feed-forward to cascaded PID, or SAC observations", "motor commands"],
      limits: "Simulation only. The estimator made the PID robust; a SAC agent did better with its own sensor history than with the estimates.",
      links: [["Repository", "https://github.com/Basar-mte/Self-Calibrating-Drone-RL"]],
      gallery: [
        { src: "img/projects/selfcal-calibration.jpg", caption: "Calibration study: estimates with a slow filter, a fast-forgetting filter, and the change detector." },
        { src: "img/projects/selfcal-recovery.jpg", caption: "Recovery after the change in each fault scenario." } ] },

    { title: "CapLeg: open powered knee and ankle prosthesis", category: "Assistive and wearable", status: "Designed and simulated", wide: true,
      meta: "Designed by me · Fusion 360, MuJoCo, ROS 2 / Gazebo", widget: "leg",
      summary: "An open, 3D-printable, capstan-driven transfemoral prosthesis. One parametric CAD model generates 26 print-ready parts, the ROS 2 description and the MuJoCo model.",
      results: [["1.3°", "knee RMS tracking in stance"], ["17 J", "ankle push-off per stride"], ["3.96 kg", "without socket"]],
      flow: ["thigh IMU angle", "gait phase from thigh angle alone", "!phase-based impedance control", "CubeMars AK80-9 + Dyneema capstan", "knee 43:1, ankle 47:1, back-drivable"],
      limits: "Designed and simulated on a hip-driven treadmill rig; not built and not worn. Not a medical device.",
      links: [["Repository", "https://github.com/Basar-mte/CapLeg"]],
      gallery: [
        { src: "img/projects/capleg-render.jpg", caption: "CapLeg, rendered from the parametric Fusion 360 model." },
        { src: "img/projects/capleg-mujoco.gif", caption: "MuJoCo treadmill hip simulator, side view." },
        { src: "img/projects/capleg-knee-capstan.jpg", caption: "Knee drive: CubeMars AK80-9 and a Dyneema capstan stage." },
        { src: "img/projects/capleg-results.jpg", caption: "Simulation results: joint tracking, torques and gait-phase estimate." } ] },

    { title: "Smart Agri-Drone", category: "Aerial robotics, Computer vision", status: "Team project", widget: "agri",
      meta: "Capstone, team of three · Pixhawk, Raspberry Pi 5, YOLOv8",
      summary: "Our capstone team built a low-cost quadcopter that finds diseased mango leaves and sprays only the trees that need them.",
      results: [["98.6%", "mAP@50 on held-out test set"], ["7,443", "leaf images we collected"]],
      flow: ["Pi camera, 640 px", "YOLOv8 on Raspberry Pi 5 (NCNN)", "!confirm disease in 3 of last 5 frames", "2 s pump burst, no re-spray within 3 m", "GPS-tagged infection map"],
      limits: "The Pixhawk flies the GPS waypoints in AUTO mode with a safety pilot. About one fifth the cost of a comparable industrial agri-drone.",
      links: [["Repository", "https://github.com/Basar-mte/smart-agri-drone"]],
      gallery: [
        { src: "img/projects/agri-field.jpg", caption: "The Smart Agri-Drone prototype in a field." },
        { src: "img/projects/agri-airborne.jpg", caption: "Flight test: autonomous flight on a predefined path." },
        { src: "img/projects/agri-side.jpg", caption: "Prototype, side view." },
        { src: "img/projects/agri-classes.jpg", caption: "The six mango-leaf disease classes in our dataset." } ] },

    { title: "DQN path planning", category: "Navigation and learning", status: "Simulation", widget: "dqn",
      meta: "Sole author · PyTorch, from scratch",
      summary: "Double DQN with a duelling head and 3-step returns, about 1,900 lines without an RL library. A point agent with a 16-ray range sensor learns to reach random goals on random maps.",
      results: [["62.0%", "success, 200 held-out 2D maps"], ["79.0%", "success in 3D"]],
      flow: ["16-ray range sensor + goal bearing", "!duelling Double DQN", "discrete motion"],
      limits: "Failures cluster in maze-like maps; a geodesic reward did not help, which points to perception and memory, not reward.",
      links: [["Repository", "https://github.com/Basar-mte/DQN-Path-planning"]],
      gallery: [
        { src: "img/projects/dqn-episode.gif", caption: "An episode flown by the trained agent, with its range-finder rays." },
        { src: "img/projects/dqn-trajectories.jpg", caption: "Trajectories on held-out maps." } ] },

    { title: "Gait recognition under occlusion", category: "Computer vision, Assistive and wearable", status: "Thesis", widget: "gait",
      meta: "Undergraduate thesis · paper accepted at IEEE CSDE 2026",
      summary: "When two people walk together, one hides parts of the other. I reconstructed occluded joints with deep learning before recognition.",
      results: [["Accepted", "IEEE CSDE 2026"], ["6", "subjects, two self-collected datasets"]],
      flow: ["two self-collected datasets, six subjects", "MediaPipe body landmarks", "!reconstruct occluded joints", "gait recognition, SMVDU-MG and SG protocols"],
      limits: "The conference paper is accepted and not yet in the published proceedings." },

    { title: "Cobot and dexterous-hand teleoperation", category: "Industrial automation", status: "Industry", widget: "teleop",
      meta: "Kranti Robotics · MediaPipe, TCP, Modbus-RTU",
      summary: "Real-time teleoperation of a 6-DOF collaborative arm from camera hand landmarks, and of a five-fingered robotic hand.",
      results: [["TCP", "cobot link"], ["Modbus-RTU", "hand link"]],
      flow: ["camera", "MediaPipe hand landmarks", "map to end-effector pose", "!6-DOF cobot over TCP", "!five-fingered hand over Modbus-RTU"],
      limits: "Built at Kranti Robotics as part of industrial work." },

    { title: "Industrial robot cells", category: "Industrial automation", status: "Industry", widget: "cell", wide: true,
      meta: "Kranti Robotics · SOLIDWORKS, Isaac Sim, ROS 2",
      summary: "Cobots with a range of grippers, machine-vision cameras and conveyors integrated into cells to customer specification, prototyped in simulation before hardware.",
      results: [["Safety", "perimeter guarding with light curtains"]],
      flow: ["customer specification", "CAD + 3D simulation", "vision + conveyor + cobot integration", "!perimeter guarding with light curtains", "commissioned cell"],
      limits: "Current work also includes VLA models, physical AI and motion control." }
  ],

  /* Smaller builds, shown as a short list under the projects */
  otherBuilds: [
    { title: "Quadruped robot", text: "Assembled and programmed a quadruped platform: actuation, gait control and embedded systems." },
    { title: "Mars rover (URC/IRC)", text: "Designed and built a rover for the University and Indian Rover Challenges: drivetrain, robotic arm, navigation and field testing." },
    { title: "Edge Runner line follower", text: "High-speed line follower: sensor arrays, controller tuning and motor control." },
    { title: "Freelance CAD", text: "SOLIDWORKS assemblies for an oscillating water column device and shock absorbers." }
  ],

  /* ---------------- VIDEOS ----------------
     youtube: the code after "v=" or after "embed/" in the YouTube link */
  videos: [
    { title: "Precision manufacturing lab setup", text: "Kranti Robotics, Dhaka.", youtube: "slRaallGDcE" },
    { title: "Project demo", text: "", youtube: "XvKJtF2un78" }
  ],

  /* ---------------- EXPERIENCE (newest first) ---------------- */
  /* Organisation logos for Experience and Education. Upload a file with
     exactly this name to img/logos/ (square PNG is best) and it appears;
     until then the initials are shown.                                 */
  logos: {
    kranti: { name: "Kranti Robotics", short: "KR", file: "img/logos/kranti.png" },
    ruet:   { name: "RUET", short: "RUET", file: "img/logos/ruet.png" },
    bitac:  { name: "BITAC", short: "BITAC", file: "img/logos/bitac.png" },
    stem:   { name: "STEM teaching", short: "STEM" }
  },
  experience: [
    { date: "Aug 2025 to present", title: "Application Specialist, Kranti Robotics, Dhaka", logo: "kranti",
      text: "Kranti Associates Canada Ltd., Advanced Robotics & Automation Lab. I research, develop and deploy intelligent robotics, machine vision and industrial automation solutions: CAD design, prototyping, robot programming, real-time teleoperation and system integration." },
    { date: "2023 to present", title: "Robotics & Control Systems Research Group, RUET", logo: "ruet",
      text: "Research under Asst. Prof. Subrata Kumar Sarker on secure navigation, legged locomotion, hazardous industrial operations, culture-aware hospital navigation, and sensor-resilient control of drones and lower-limb prostheses." },
    { date: "2022 to 2025", title: "Robotics & Automation Lab (RAL), Dept. of Mechatronics Engineering, RUET", logo: "ruet",
      text: "Robotic control through mechanical and mathematical modelling, with MATLAB/Simulink and NVIDIA Isaac Sim for simulation and motion control." },
    { date: "Part-time", title: "STEM Instructor (Science & Robotics), schools and colleges in Bangladesh", logo: "stem",
      text: "Taught STEM subjects, delivered Arduino and ESP32 robotics training, and mentored students for robotics competitions." },
    { date: "Mar to Apr 2023", title: "Industrial Trainee, Bangladesh Industrial Technical Assistance Centre (BITAC)", logo: "bitac",
      text: "Rotations across CNC machining and large-scale moulding; designed and fabricated a sand mould for a casting project." }
  ],

  /* ---------------- EDUCATION ---------------- */
  education: [
    { degree: "B.Sc. in Mechatronics Engineering",
      logo: "ruet", school: "Rajshahi University of Engineering & Technology (RUET)",
      date: "Jan 2020 to Jul 2025", grade: "CGPA 3.57/4.00",
      /* timeline entries under the degree */
      details: [
        { title: "Undergraduate thesis", text: "\"Hybrid Reconstruction Approach for Occluded Regions in Multi-Person Gait Recognition\", supervised by Sarafat Hussain Abhi, Assistant Professor, Department of Mechatronics Engineering. A paper from this work is accepted at IEEE CSDE 2026." },
        { title: "Robotics and Automation Lab, RUET", text: "Trained under Professor Md. Emdadul Haque in the full loop: design in SOLIDWORKS, simulate in ROS, build, measure on hardware, then design the controller from those measurements." }
      ],
      courses: ["Robotics", "Control Systems", "Digital Signal Processing & Machine Vision", "Artificial Intelligence", "Design of Mechatronics Systems", "Embedded Systems", "Microcontrollers & Interfacing", "Sensors & Instrumentation", "Signals & Linear Systems"] }
  ],

  /* ---------------- CERTIFICATIONS ----------------
     category: the filter buttons are made from these names.
     date: any text. link: optional credential URL.
     image: the certificate picture in img/certificates/. Upload a file
            with exactly this name; until then the card shows the issuer.
     id:    optional credential number, shown on the card.          */
  certifications: [
    { name: "Introduction to Unmanned Aerial Systems / Drone Technology", issuer: "University of Alaska Fairbanks", date: "Sep 2026", category: "Robotics and UAVs", image: "img/certificates/uas-drone-technology.jpg", link: "https://coursera.org/verify/ITC07D7K6VY7" },
    { name: "Control Design Onramp with Simulink", issuer: "MathWorks", date: "Apr 2026", category: "Control and simulation", image: "img/certificates/control-design-onramp.jpg", link: "" },
    { name: "Simulink Onramp", issuer: "MathWorks", date: "Apr 2026", category: "Control and simulation", image: "img/certificates/simulink-onramp.jpg", link: "" },
    { name: "Introduction to Programming with MATLAB", issuer: "Vanderbilt University", date: "Oct 2024", category: "Programming and machine learning", image: "img/certificates/matlab-programming.jpg", link: "https://coursera.org/verify/S6UC71EC7ZOA" },
    { name: "SOLIDWORKS Additive Manufacturing Associate", issuer: "Dassault Systèmes", date: "Sep 2024", category: "CAD and manufacturing", image: "img/certificates/solidworks-additive.jpg", link: "", id: "C-ME6FNCP8X7" },
    { name: "3DSwymer Associate", issuer: "Dassault Systèmes", date: "Sep 2024", category: "CAD and manufacturing", image: "img/certificates/3dswymer-associate.jpg", link: "" },
    { name: "SOLIDWORKS Sustainability Associate", issuer: "Dassault Systèmes", date: "Sep 2024", category: "CAD and manufacturing", image: "img/certificates/solidworks-sustainability.jpg", link: "", id: "C-ET8CYV2XS5" },
    { name: "SOLIDWORKS CAD Design Associate (CSWA)", issuer: "Dassault Systèmes", date: "Sep 2024", category: "CAD and manufacturing", image: "img/certificates/solidworks-cswa.jpg", link: "" },
    { name: "Understanding Research Methods", issuer: "University of London", date: "Nov 2023", category: "Research and professional", image: "img/certificates/research-methods.jpg", link: "https://coursera.org/verify/8BKVAR5ZN235" },
    { name: "Supervised Machine Learning: Regression and Classification", issuer: "Stanford Online / DeepLearning.AI", date: "May 2023", category: "Programming and machine learning", image: "img/certificates/supervised-ml.jpg", link: "https://coursera.org/verify/LZVFMNM6MBCK" },
    { name: "LinkedIn Marketing Fundamentals", issuer: "LinkedIn Marketing Labs", date: "May 2022, valid to May 2024", category: "Research and professional", image: "img/certificates/linkedin-marketing.jpg", link: "https://verify.skilljar.com/c/tj25u5f9s4wg" },
    { name: "Programming for Everybody (Getting Started with Python)", issuer: "University of Michigan", date: "Apr 2022", category: "Programming and machine learning", image: "img/certificates/python-for-everybody.jpg", link: "https://coursera.org/verify/YR5SMFS4EU4T" }
  ],

  /* ---------------- AWARDS AND LEADERSHIP ---------------- */
  awards: [
    { title: "Best Poster Presentation", org: "Department of Mechatronics Engineering, RUET", date: "2022",
      text: "For the poster \"Department of Mechatronics Engineering in 2031: How I Want to See It\"." },
    { title: "Brightest Student of the Union", org: "Tarar Mela", date: "Jul 2022", text: "" },
    { title: "District Winner, ICT Olympiad", org: "Bangladesh", date: "2018", text: "" },
    { title: "Brightest Student of the Year", org: "Green View High School, Chapainawabganj", date: "2017", text: "" }
  ],

  /* ---------------- CO-CURRICULAR ACTIVITIES ----------------
     icon: "ball", "run", "robot", "heart" or "people".
     logo: optional club logo, shown instead of the icon.
     activityPhotos: upload a picture to img/activities/ and add a line.
     The photo wall arranges itself; click a photo to open it.          */
  activities: [
    { title: "Captain, MTE football team", org: "Department of Mechatronics Engineering, RUET", date: "2023 to 2024", icon: "ball", text: "Led the department football team." },
    { title: "Marathon runner", org: "7K fun run", date: "", icon: "run", text: "Off the pitch, I run." },
    { title: "Robotics Society of RUET", org: "Planning & Development (2021–22), Treasurer (2022–24), Secretary of Liaison (2024–25)", date: "2021 to 2025", icon: "robot", logo: "img/logos/robotic-society.png", text: "" },
    { title: "Vice President, Nirapod Rokter Bondhon", org: "Blood-donation club, RUET", date: "2024 to 2025", icon: "heart", logo: "img/logos/nirob.png", text: "" },
    { title: "Class Representative", org: "Mechatronics Engineering, RUET. Organised departmental seminars and industrial visits.", date: "2020 to 2024", icon: "people", text: "" }
  ],
  activityPhotos: [
    { src: "img/activities/football-mte-purple.jpg", caption: "MTE football team, RUET" },
    { src: "img/activities/marathon-7k.jpg", caption: "7K fun run, bib C258" },
    { src: "img/activities/football-51.jpg", caption: "Number 51, evening game" },
    { src: "img/activities/football-match.jpg", caption: "Number 44, chasing the ball" },
    { src: "img/activities/team-mte-blue.jpg", caption: "MTE team, RUET" },
    { src: "img/activities/football-padakhep.jpg", caption: "Padakhep team, under the lights" },
    { src: "img/activities/football-gvhsian.jpg", caption: "GVHSian team" },
    { src: "img/activities/football-mud.jpg", caption: "After a muddy game" },
    { src: "img/activities/football-team-red.jpg", caption: "Team photo before a match" }
  ],

  /* ---------------- SKILLS ----------------
     name: the skill. icon: a name from icons.js, or "" for initials.
     used: where it was used. Write the start of a project title
           ("HospitalNav-v1"), "cert:" + the start of a certificate name,
           or "exp:" + the start of a job title. Leave [] if none.     */
  skills: [
    { group: "Programming", items: [
      { name: "Python", icon: "python", used: ["HospitalNav-v1", "PROBE", "Self-calibrating", "DQN", "Smart Agri", "cert:Programming for Everybody"] },
      { name: "MATLAB", icon: "", used: ["cert:Introduction to Programming with MATLAB", "exp:Robotics & Automation Lab"] },
      { name: "C", icon: "c", used: [] },
      { name: "C++", icon: "cpp", used: [] },
      { name: "Lua", icon: "lua", used: [] } ] },
    { group: "AI and learning", items: [
      { name: "Reinforcement learning", icon: "", used: ["HospitalNav-v1", "DQN", "PROBE", "Self-calibrating"] },
      { name: "PyTorch", icon: "pytorch", used: ["DQN", "Self-calibrating"] },
      { name: "Stable-Baselines3", icon: "", used: ["HospitalNav-v1"] },
      { name: "Robot learning", icon: "", used: ["HospitalNav-v1"] },
      { name: "TensorFlow / Keras", icon: "tensorflow", used: [] },
      { name: "Vision Transformers (ViT / UNI)", icon: "", used: [] },
      { name: "CNN, ResNet, R-CNN", icon: "", used: [] },
      { name: "LSTM / Bi-LSTM", icon: "", used: [] },
      { name: "Multiple-instance learning", icon: "", used: [] } ] },
    { group: "Vision", items: [
      { name: "YOLO", icon: "yolo", used: ["Smart Agri"] },
      { name: "MediaPipe", icon: "mediapipe", used: ["Cobot and"] },
      { name: "OpenCV", icon: "opencv", used: [] },
      { name: "Machine vision", icon: "", used: ["Industrial robot"] } ] },
    { group: "Robotics and control", items: [
      { name: "ROS 2", icon: "ros", used: ["HospitalNav-v1", "CapLeg", "Industrial robot"] },
      { name: "Gazebo, RViz", icon: "", used: ["HospitalNav-v1", "CapLeg"] },
      { name: "MuJoCo", icon: "", used: ["CapLeg", "PROBE"] },
      { name: "NVIDIA Isaac Sim", icon: "nvidia", used: ["Industrial robot", "exp:Robotics & Automation Lab"] },
      { name: "State estimation (Kalman, UKF)", icon: "", used: ["PROBE", "Self-calibrating"] },
      { name: "Impedance control", icon: "", used: ["CapLeg", "When the Signals"] },
      { name: "Simulink", icon: "", used: ["cert:Simulink Onramp", "cert:Control Design", "exp:Robotics & Automation Lab"] },
      { name: "Motion control", icon: "", used: ["exp:Robotics & Automation Lab"] },
      { name: "RoboDK", icon: "", used: [] },
      { name: "COSMOS", icon: "", used: [] } ] },
    { group: "CAD and hardware", items: [
      { name: "SOLIDWORKS (CSWA)", icon: "solidworks", used: ["Industrial robot", "cert:SOLIDWORKS CAD", "cert:SOLIDWORKS Additive", "cert:SOLIDWORKS Sustainability"] },
      { name: "Autodesk Fusion 360", icon: "autodesk", used: ["CapLeg"] },
      { name: "Modbus-RTU / TCP", icon: "", used: ["Cobot and"] },
      { name: "Raspberry Pi, Pixhawk", icon: "rpi", used: ["Smart Agri"] },
      { name: "Arduino, ESP32", icon: "arduino", used: ["exp:STEM Instructor"] },
      { name: "PLC", icon: "", used: [] },
      { name: "ANSYS", icon: "ansys", used: [] },
      { name: "Microchip Studio", icon: "", used: [] },
      { name: "FDM 3D printing", icon: "", used: [] } ] },
    { group: "Tools", items: [
      { name: "Linux", icon: "linux", used: [] },
      { name: "Git", icon: "git", used: [] },
      { name: "VS Code", icon: "", used: [] },
      { name: "Anaconda", icon: "anaconda", used: [] },
      { name: "Google Colab", icon: "colab", used: [] },
      { name: "LaTeX", icon: "latex", used: [] } ] }
  ],

  /* ---------------- CONTACT ---------------- */
  contact: {
    title: "Looking for PhD positions in robotics",
    text: "I am applying to PhD programs in robot navigation, aerial robotics, assistive robotics and robot learning. If my work fits your group, I would be glad to hear from you."
  },

  footer: "Md. Abul Basar Roky · Rajshahi University of Engineering & Technology, Bangladesh"
};
