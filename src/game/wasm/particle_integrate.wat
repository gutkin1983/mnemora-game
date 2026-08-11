;; Particle integrate kernel — WASM SIMD128 (f32x4)
;; Memory layout (SoA, each stream is f32[i]):
;;   We pass base pointers as byte offsets into linear memory that the JS
;;   host writes into (shared ArrayBuffer views).
;;
;; export integrate(
;;   x:i32, y:i32, vx:i32, vy:i32, life:i32,  ;; byte offsets
;;   n:i32,                                   ;; particle count
;;   dt:f32, drag:f32
;; )
;;
;; For i in 0..n step 4:
;;   life[i..i+3] -= dt
;;   x += vx * dt; y += vy * dt
;;   vx *= drag; vy *= drag
;; Remainder (n%4) done scalar.

(module
  (memory (export "memory") 1)

  (func $integrate
    (export "integrate")
    (param $x i32) (param $y i32) (param $vx i32) (param $vy i32) (param $life i32)
    (param $n i32)
    (param $dt f32) (param $drag f32)

    (local $i i32)
    (local $n4 i32)
    (local $off i32)
    (local $dt4 v128)
    (local $drag4 v128)
    (local $v v128)
    (local $tmp v128)

    ;; broadcast scalars to f32x4
    (local.set $dt4 (f32x4.splat (local.get $dt)))
    (local.set $drag4 (f32x4.splat (local.get $drag)))

    ;; n4 = n & ~3
    (local.set $n4 (i32.and (local.get $n) (i32.const -4)))

    (local.set $i (i32.const 0))
    (block $done4
      (loop $loop4
        (br_if $done4 (i32.ge_u (local.get $i) (local.get $n4)))

        ;; byte offset = i * 4
        (local.set $off (i32.shl (local.get $i) (i32.const 2)))

        ;; life -= dt
        (local.set $v
          (f32x4.sub
            (v128.load (i32.add (local.get $life) (local.get $off)))
            (local.get $dt4)))
        (v128.store (i32.add (local.get $life) (local.get $off)) (local.get $v))

        ;; x += vx * dt
        (local.set $tmp
          (f32x4.mul
            (v128.load (i32.add (local.get $vx) (local.get $off)))
            (local.get $dt4)))
        (local.set $v
          (f32x4.add
            (v128.load (i32.add (local.get $x) (local.get $off)))
            (local.get $tmp)))
        (v128.store (i32.add (local.get $x) (local.get $off)) (local.get $v))

        ;; y += vy * dt
        (local.set $tmp
          (f32x4.mul
            (v128.load (i32.add (local.get $vy) (local.get $off)))
            (local.get $dt4)))
        (local.set $v
          (f32x4.add
            (v128.load (i32.add (local.get $y) (local.get $off)))
            (local.get $tmp)))
        (v128.store (i32.add (local.get $y) (local.get $off)) (local.get $v))

        ;; vx *= drag
        (local.set $v
          (f32x4.mul
            (v128.load (i32.add (local.get $vx) (local.get $off)))
            (local.get $drag4)))
        (v128.store (i32.add (local.get $vx) (local.get $off)) (local.get $v))

        ;; vy *= drag
        (local.set $v
          (f32x4.mul
            (v128.load (i32.add (local.get $vy) (local.get $off)))
            (local.get $drag4)))
        (v128.store (i32.add (local.get $vy) (local.get $off)) (local.get $v))

        (local.set $i (i32.add (local.get $i) (i32.const 4)))
        (br $loop4)
      )
    )

    ;; scalar tail i = n4 .. n
    (block $done1
      (loop $loop1
        (br_if $done1 (i32.ge_u (local.get $i) (local.get $n)))
        (local.set $off (i32.shl (local.get $i) (i32.const 2)))

        (f32.store
          (i32.add (local.get $life) (local.get $off))
          (f32.sub
            (f32.load (i32.add (local.get $life) (local.get $off)))
            (local.get $dt)))

        (f32.store
          (i32.add (local.get $x) (local.get $off))
          (f32.add
            (f32.load (i32.add (local.get $x) (local.get $off)))
            (f32.mul
              (f32.load (i32.add (local.get $vx) (local.get $off)))
              (local.get $dt))))

        (f32.store
          (i32.add (local.get $y) (local.get $off))
          (f32.add
            (f32.load (i32.add (local.get $y) (local.get $off)))
            (f32.mul
              (f32.load (i32.add (local.get $vy) (local.get $off)))
              (local.get $dt))))

        (f32.store
          (i32.add (local.get $vx) (local.get $off))
          (f32.mul
            (f32.load (i32.add (local.get $vx) (local.get $off)))
            (local.get $drag)))

        (f32.store
          (i32.add (local.get $vy) (local.get $off))
          (f32.mul
            (f32.load (i32.add (local.get $vy) (local.get $off)))
            (local.get $drag)))

        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $loop1)
      )
    )
  )
)
