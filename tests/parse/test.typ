#import "/src/parse.typ": parse-node, root-body, world
#import "/src/lib.typ": tableau, open, closed

// Unnumbered multi-line formulas and math marks
#{
  let (steps, children) = parse-node[
    $ p or q \ not p $
    - $ p \ open $
  ]
  assert.eq(steps.len(), 2)
  assert.eq(steps.at(0).mark, none)
  assert.eq(steps.at(1).mark, none)
  assert.eq(children.len(), 1)
  let (csteps, _) = parse-node(children.at(0))
  assert.eq(csteps.len(), 2)
  assert.eq(csteps.at(1).mark, "open")
}

// Line numbers, labels, @refs, comma-separated refs, and markup marks
#{
  let (steps, _) = parse-node[
    1. $p or q$ <disj>
    2. $not p$ <neg>
    3. $p$ @disj #closed @neg, @disj
  ]
  assert.eq(steps.len(), 4)
  assert.eq(steps.at(0).number, 1)
  assert.eq(steps.at(0).name, "disj")
  assert.eq(steps.at(1).number, 2)
  assert.eq(steps.at(1).name, "neg")
  assert.eq(steps.at(2).number, 3)
  assert.eq(steps.at(2).refs, ("disj",))
  assert.eq(steps.at(3).mark, "closed")
  assert.eq(steps.at(3).refs, ("neg", "disj"))
}

// World variants and adjacent bracket annotations
#{
  let (steps, _) = parse-node[
    1. $p$ (w)
    2. $q$ (w1)(1)
    3. $r$ ($w_1$)(1,2)
    4. $s$ (2)($w_2$)
    5. $t world(1)$ (3)
    6. $u world(w_2)$ (4)
  ]
  assert.eq(steps.len(), 6)
  assert.eq(steps.at(0).world, symbol("w"))
  assert.eq(steps.at(1).world, [w1])
  assert.eq(steps.at(1).refs, ("1",))
  assert.eq(steps.at(2).world, $w_1$.body)
  assert.eq(steps.at(2).refs, ("1", "2"))
  assert.eq(steps.at(3).world, $w_2$.body)
  assert.eq(steps.at(3).refs, ("2",))
  assert.eq(steps.at(4).world, $w_1$)
  assert.eq(steps.at(4).refs, ("3",))
  assert.eq(steps.at(5).world, $w_2$.body)
  assert.eq(steps.at(5).refs, ("4",))
}

// Empty tableau and blank lines (parbreak) inside a tableau
#{
  assert.eq(root-body([]), none)
  assert.eq(root-body([ ]), none)
  assert.eq(tableau([]), [])
  let (steps, children) = parse-node(root-body[
    - $p or q$

      - $p$
      - $q$
  ])
  assert.eq(steps.len(), 1)
  assert.eq(children.len(), 2)
}
