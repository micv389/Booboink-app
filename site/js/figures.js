// What the page shows: the figures it turns between, in this order, and the outfit they wear in Studio. Every value
// that belongs to one figure is here, so another figure is another entry.

// Cloudflare keeps a copy per address. ?v= is the start of the file's sha256: model/build.py prints it after a build.
export const FIGURES = {
  front: {
    file: "booboink.glb?v=b0fe1353",
    // The name on the title and on the button that leads here, and that button's drawing as a path in a box of 24.
    name: "Boobies",
    icon: "M3 16.5a4 4 0 1 0 8 0 4 4 0 1 0-8 0M13 17a4 4 0 1 0 8 0 4 4 0 1 0-8 0"
      + "M7.5 12.5C8 8.5 10 5.5 13 4c1 3 2.5 6 3.8 9M13 4c2-1.6 4.6-1.6 6.6 0-2 1.6-4.6 1.6-6.6 0z",
    // Metres the camera must fit, the height of the ellipse the picture fades out in, and the height it looks at.
    frame: { width: 0.35, height: 0.25, fade: 0.143, centre: 0.012 },
    // How deep the upright axis runs that the body turns about when it shakes: the middle of the trunk, in metres.
    axis: -0.06,
    // The bone names of model/booboink/rig.py and its breast radius, then the springs of physics.js.
    rig: {
      bones: ["breast_L", "breast_R"], tips: ["tip_L", "tip_R"],
      hz: 2.0, damping: 0.12, spread: 0.06, travel: 0.035, gap: 0.015, radius: 0.078,
      swing: 2.5, slide: 0.85, followHz: 3.3, followGain: 0.6, coupling: 0, drag: 0, driveGain: 1, stop: 0,
    },
    // How near a mass a finger must land to hold it, and the height above which it holds nothing, in metres.
    grip: { reach: 0.085, top: Infinity },
    // Width of the touch map in metres and of the X-ray and warmth maps in mm, and which body imaging.js draws.
    heat: 0.36, film: 320, anatomy: "chest",
    // The meshes snow settles on, and the pieces that get a fur trim: round each cup, or along one waist.
    snow: ["body", "cup_left", "cup_right"],
    fur: { pieces: ["cup_left", "cup_right"], waist: false },
    // The bell hangs from the middle of this mesh, or from the loose end with this number in its cloth chart.
    bell: { mesh: "ties", tail: 0 },
    cloth: false,
  },
  rear: {
    file: "booty.glb?v=331bdae2",
    name: "Booty",
    icon: "M12 7.5C8 5.5 4 8.5 4 13c0 4.5 3.5 8 8 8s8-3.5 8-8c0-4.5-4-7.5-8-5.5zM12 7.5c1.7 3 1.7 6.5.4 9.5"
      + "M12 7.5C12 5 13.8 3 17 3c0 2.5-1.8 4.5-5 4.5z",
    // ?booty opens the page on this figure.
    query: "booty",
    frame: { width: 0.402, height: 0.304, fade: 0.19, centre: -0.003 },
    axis: 0.05,
    // The joint names of model/booboink/booty.py. These springs are slower, linked to each other and driven less.
    rig: {
      bones: ["hip_L", "hip_R"], tips: ["follow_L", "follow_R"],
      hz: 1.56, damping: 0.14, spread: 0.14, travel: 0.036, gap: 0.005, radius: 0.091,
      swing: 2.45, slide: 0.80, followHz: 2.65, followGain: 0.64, coupling: 19, drag: 1.6, driveGain: 0.82, stop: 0.35,
    },
    grip: { reach: 0.109, top: 0.045 },
    heat: 0.46, film: 440, anatomy: "hips",
    snow: ["body", "bottoms"],
    fur: { pieces: ["bottoms"], waist: true },
    bell: { mesh: "bands", tail: 4 },
    cloth: true,
  },
  male: {
    procedural: "male",
    name: "Mann",
    icon: "M10 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM13.5 5.5L20 2m0 0h-4.5M20 2v4.5",
    frame: { width: 0.390, height: 0.315, fade: 0.195, centre: -0.040 },
    axis: -0.05,
    rig: {
      bones: ["bulge_shaft", "bulge_sac"], tips: ["tip_shaft", "tip_sac"],
      hz: 1.88, damping: 0.145, spread: -0.16, travel: 0.023, gap: 0.014, radius: 0.048,
      swing: 1.75, slide: 0.72, followHz: 2.85, followGain: 0.56, coupling: 34, drag: 3.4, driveGain: 0.92, stop: 0.35,
    },
    grip: { reach: 0.115, top: 0.035 },
    heat: 0.42, film: 390, anatomy: "hips",
    snow: ["body", "shorts"],
    fur: { pieces: ["shorts"], waist: true },
    bell: null,
    cloth: false,
  },
};

// festive adds the fur trim, the bell, the snow and the update label. key and rim are the colours of two lights.
export const OUTFITS = {
  plain: { cloth: "fabric", key: 0xfff2ea, rim: 0xffded7, festive: false },
  christmas: { cloth: "velvet", key: 0xffead8, rim: 0xffd5ae, festive: true },
};
export const OUTFIT = OUTFITS.christmas;
