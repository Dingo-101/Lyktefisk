// Kartet over korallabyrinten og innstillingene for spillet.
// # = korallvegg, . = plankton, o = stor perle, G = manetenes hjem, - = dør, P = startpunkt for fisken
const MAP=[
"###################",
"#o.......#.......o#",
"#.##.###.#.###.##.#",
"#.................#",
"#.##.#.#####.#.##.#",
"#....#...#...#....#",
"####.### # ###.####",
"   #.#       #.#   ",
"####.# ##-## #.####",
"    .  #GGG#  .    ",
"####.# ##### #.####",
"   #.#       #.#   ",
"####.# ##### #.####",
"#........#........#",
"#.##.###.#.###.##.#",
"#o.#.....P.....#.o#",
"##.#.#.#####.#.#.##",
"#....#...#...#....#",
"#.######.#.######.#",
"#.................#",
"###################"];
const W=19,H=21;
const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};

// De fire manetene: farge og hjørnet de svømmer til når de "hviler"
const JELLY=[{c:'#c77dff',corner:[17,-2]},{c:'#ff7eb6',corner:[1,-2]},{c:'#3fe0d0',corner:[17,22]},{c:'#ffa94d',corner:[1,22]}];

// Vanskelighetsgrader
const MODES={
  lett:{name:'Lett',lives:5,ps:8,gs:5.6,gl:.3,fr:9,frMin:4,frStep:.6,frSpd:3.6,rel:[0,4,8,12],hit:.5,corner:.45,elroy:25,elroyX:1.12,phases:[10,15,10,15,7,20,5,1e9],desc:'5 liv · rolige maneter · lang perletid'},
  vanskelig:{name:'Vanskelig',lives:3,ps:7.4,gs:7.1,gl:.4,fr:4,frMin:1.5,frStep:.6,frSpd:4.6,rel:[0,1,3,5],hit:.7,corner:.2,elroy:45,elroyX:1.22,phases:[5,25,5,25,3,1e9],desc:'3 liv · raske og smarte maneter · kort perletid'}};

const $=id=>document.getElementById(id);
