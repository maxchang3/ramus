#import "/src/lib.typ": tableau, open, closed

#let reject(message, body) = {
  let error = catch(() => tableau(body))
  assert.ne(error, none, message: "Expected an error containing " + message)
  assert(error.contains(message), message: error)
}

#reject("root bullet")[$p$]
#reject("single root bullet")[
  1. $p and q$
  - 2. $p$ (1)
]
#reject("single root bullet")[
  - $p$
  - $q$
]

#reject("Wrap formulas in $...$")[
  - hello
]
#reject("Place annotations")[
  - (1)
]
#reject("Unexpected content in tableau")[
  - $p$ hello
]

#reject("before the child branches")[
  - 1. $p or q$
    - 2. $p$ (4)
    4. $p and r$
    - 3. $q$ (1)
]
#reject("before the child branches")[
  - $p$
    - $q$
    $r$
]

#reject("label after the equation")[
  - 1. $p #<hyp>$
]
#reject("references after the equation")[
  - 1. $p$ <hyp>
    2. $q and #[r @hyp]$
]
#reject("references after the equation")[
  - 1. $p$ <hyp>
    2. $q #[@hyp]$
]

#reject("only one marker")[
  - $p$ #open #closed
]
#reject("last step")[
  - $ p \ closed \ q $
]
#reject("last step")[
  - 1. $p$ #closed
    2. $q$
]
#reject("cannot have children")[
  - $ p \ closed $
    - $q$
]
#reject("cannot have children")[
  - 1. $p$ #open
    - 2. $q$
]

#reject("Duplicate line number")[
  - 1. $p or q$
    - 2. $p$
    - 2. $q$
]
#reject("Unknown line on this path")[
  - 1. $p or q$
    - 2. $p$ <left>
    - 3. $q$ @left
]
#reject("Unknown line on this path")[
  - 1. $p$ (2)
    2. $q$
]
