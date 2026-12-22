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

#pagebreak()

// 6. Distributivity: unequal leaf heights with multi-digit closure refs
#tableau[
  - 1. $not ((p or (q and r)) -> ((p or q) and (p or r)))$
    2. $p or (q and r)$ (1)
    3. $not ((p or q) and (p or r))$ (1)
    - 4. $not (p or q)$ (3)
      6. $not p$ (4)
      7. $not q$ (4)
      - 8. $p$ (2) #closed (8,6)
      - 9. $q and r$ (2)
        10. $q$ (9)
        11. $r$ (9) #closed (10,7)
    - 5. $not (p or r)$ (3)
      12. $not p$ (5)
      13. $not r$ (5)
      - 14. $p$ (2) #closed (14,12)
      - 15. $q and r$ (2)
        16. $q$ (15)
        17. $r$ (15) #closed (17,13)
]

#pagebreak()

// 7. Tall sibling next to a deeper branching subtree (compact contour stress test)
#tableau[
  - 1. $(a and b and c and d and e) or ((p or q) and (r or s))$
    2. $not e$
    3. $not p$
    4. $not q$
    - 5. $a and b and c and d and e$ (1)
      7. $a$ (5)
      8. $b$ (5)
      9. $c$ (5)
      10. $d$ (5)
      11. $e$ (5) #closed (2,11)
    - 6. $(p or q) and (r or s)$ (1)
      12. $p or q$ (6)
      13. $r or s$ (6)
      - 14. $p$ (12) #closed (3,14)
      - 15. $q$ (12)
        - 16. $r$ (13) #closed (4,15)
        - 17. $s$ (13) #closed (4,15)
]

#pagebreak()

// 8. Very wide quantified FOL root with narrow skewed branches
#tableau[
  - 1. $not ((forall x (F x -> G x) and forall x (G x -> H x)) -> forall x (F x -> H x))$
    2. $forall x (F x -> G x) and forall x (G x -> H x)$ (1)
    3. $not forall x (F x -> H x)$ (1)
    4. $forall x (F x -> G x)$ (2)
    5. $forall x (G x -> H x)$ (2)
    6. $exists x not (F x -> H x)$ (3)
    7. $not (F a -> H a)$ (6)
    8. $F a$ (7)
    9. $not H a$ (7)
    10. $F a -> G a$ (4)
    - 11. $not F a$ (10) #closed (8,11)
    - 12. $G a$ (10)
      13. $G a -> H a$ (5)
      - 14. $not G a$ (13) #closed (12,14)
      - 15. $H a$ (13) #closed (9,15)
]

#pagebreak()

// 9. Narrow root, 3-way asymmetric branching, and unary child chain
#tableau[
  - 1. $p or q or r$
    - 2. $(p and (s -> t)) and (u <-> v)$ (1)
      - 5. $p and (s -> t)$ (2)
        6. $u <-> v$ (2)
        - 7. $p$ (5) #open
    - 3. $q$ (1) #open
    - 4. $(r and w) or (x and y and z)$ (1)
      - 8. $r and w$ (4)
        10. $r$ (8)
        11. $w$ (8) #open
      - 9. $x and y and z$ (4)
        12. $x$ (9)
        13. $y$ (9)
        14. $z$ (9) #open
]

#pagebreak()

// 10. Non-compact mode on asymmetric tree (full bounding-box separation)
#tableau(compact: false)[
  - 1. $(a and b and c and d and e) or ((p or q) and (r or s))$
    2. $not e$
    3. $not p$
    4. $not q$
    - 5. $a and b and c and d and e$ (1)
      7. $a$ (5)
      8. $b$ (5)
      9. $c$ (5)
      10. $d$ (5)
      11. $e$ (5) #closed (2,11)
    - 6. $(p or q) and (r or s)$ (1)
      12. $p or q$ (6)
      13. $r or s$ (6)
      - 14. $p$ (12) #closed (3,14)
      - 15. $q$ (12)
        - 16. $r$ (13) #closed (4,15)
        - 17. $s$ (13) #closed (4,15)
]
