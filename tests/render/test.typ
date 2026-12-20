#import "/src/lib.typ": tableau, world, open, closed
#set page(width: auto, height: auto, margin: 10pt)

// 1. Unnumbered multi-line formulas with math marks
#tableau[
  - $ p or q \ not p $
    - $ p \ closed $
    - $ q \ open $
]

#pagebreak()

// 2. Numbered formulas with labels, @refs, and comma-separated refs
#tableau[
  - 1. $p or q$ <disj>
    2. $not p$ <neg>
    - 3. $p$ <pos> @disj #closed @neg, @pos
    - 4. $q$ @disj #open
]

#pagebreak()

// 3. World syntax variants and adjacent bracket annotations
#tableau[
  - 1. $square p$ ($w_1$)
    2. $w_1 R w_2$ (1)
    3. $p$ ($w_2$)(1,2)
    4. $q$ (w)(2)
    5. $r world(1)$ (3)
    6. $s world(w_2)$ (4)
    7. $t$ (2)($w_1$) #open
]

#pagebreak()

// 4. Custom layout, dark-theme text.fill inheritance, and custom branch markers
#box(fill: rgb("#111111"), inset: 8pt)[
  #set text(fill: white)
  #tableau(compact: false, spacing: (1.5em, 1.8em), open: sym.arrow.t, closed: sym.bot)[
    - 1. $p or q$ (w)
      - 2. $p$ (w)(1) #open
      - 3. $q$ (w)(1) #closed (1,3)
  ]
]

#pagebreak()

// 5. Wide formulas and unequal subtrees. Lines 5 and 6 are introduced together.
#tableau[
  - 1. $(p and q) or (r or (s and t))$
    2. $not p$
    3. $not r$
    4. $not t$
    - 5. $p and q$ (1)
      7. $p$ (5)
      8. $q$ (5) #closed (2,7)
    - 6. $r or (s and t)$ (1)
      - 9. $r$ (6) #closed (3,9)
      - 10. $s and t$ (6)
        11. $s$ (10)
        12. $t$ (10) #closed (4,12)
]
