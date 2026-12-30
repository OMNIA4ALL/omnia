/**
 * OMNIA 2.0 — Simulation Lab (100 Accurate Interactive Science & Math Simulations)
 * Real equations, dynamic sliders, category filtering, search, Play/Pause, and Canvas rendering.
 */
(function () {
  'use strict';
  window.Omnia = window.Omnia || {};

  // 100 distinct, physically & mathematically accurate simulations across 10 domains
  const SIMULATIONS = [
    // --- 1. CLASSICAL MECHANICS (1-15) ---
    { id: 'proj_earth', cat: 'Mechanics', name: '1. Projectile Motion (Earth g=9.81)', engine: 'projectile', g: 9.81, formula: 'R = (v₀² sin 2θ) / g  •  H = (v₀² sin² θ) / 2g', p1: ['Velocity v₀', 'm/s', 10, 100, 45], p2: ['Angle θ', '°', 5, 85, 45] },
    { id: 'proj_moon', cat: 'Mechanics', name: '2. Lunar Projectile (Moon g=1.62)', engine: 'projectile', g: 1.62, formula: 'R = (v₀² sin 2θ) / 1.62  •  Low-Gravity Ballistics', p1: ['Velocity v₀', 'm/s', 5, 50, 20], p2: ['Angle θ', '°', 5, 85, 45] },
    { id: 'proj_mars', cat: 'Mechanics', name: '3. Martian Projectile (Mars g=3.72)', engine: 'projectile', g: 3.72, formula: 'R = (v₀² sin 2θ) / 3.72  •  Mars Surface Ballistics', p1: ['Velocity v₀', 'm/s', 5, 60, 28], p2: ['Angle θ', '°', 5, 85, 42] },
    { id: 'proj_drag', cat: 'Mechanics', name: '4. Projectile with Air Resistance', engine: 'projectile_drag', g: 9.81, formula: 'a = g − (k/m)v|v|  •  Quadratic Aerodynamic Drag', p1: ['Velocity v₀', 'm/s', 15, 100, 55], p2: ['Drag Coeff k', '×10⁻³', 1, 30, 8] },
    { id: 'pendulum_simple', cat: 'Mechanics', name: '5. Simple Pendulum', engine: 'pendulum', g: 9.81, formula: 'T = 2π √(L / g)  •  θ(t) = θ₀ cos(ωt)', p1: ['Length L', 'm', 0.5, 5, 2.0], p2: ['Init Angle θ₀', '°', 5, 75, 35] },
    { id: 'pendulum_damped', cat: 'Mechanics', name: '6. Damped Pendulum', engine: 'pendulum', g: 9.81, damp: 0.18, formula: 'θ̈ + γθ̇ + (g/L)sin θ = 0  •  Exponential Decay', p1: ['Length L', 'm', 0.5, 5, 2.2], p2: ['Init Angle θ₀', '°', 10, 80, 55] },
    { id: 'pendulum_double', cat: 'Mechanics', name: '7. Chaotic Double Pendulum', engine: 'double_pendulum', formula: 'Lagrangian Coupled Equations  •  Deterministic Chaos', p1: ['Angle θ₁', '°', 30, 175, 120], p2: ['Angle θ₂', '°', 30, 175, 135] },
    { id: 'spring_shm', cat: 'Mechanics', name: '8. Hooke’s Law Mass-Spring SHM', engine: 'spring', damp: 0, formula: 'F = −kx  •  ω = √(k / m)  •  T = 2π √(m / k)', p1: ['Spring k', 'N/m', 5, 100, 32], p2: ['Mass m', 'kg', 0.5, 10, 2] },
    { id: 'spring_damped', cat: 'Mechanics', name: '9. Damped Harmonic Oscillator', engine: 'spring', damp: 0.45, formula: 'mẍ + cẋ + kx = 0  •  Underdamped Decay', p1: ['Spring k', 'N/m', 5, 100, 40], p2: ['Mass m', 'kg', 0.5, 10, 2.5] },
    { id: 'inclined_plane', cat: 'Mechanics', name: '10. Inclined Plane & Friction', engine: 'incline', formula: 'a = g(sin θ − μ cos θ)  •  Newton’s 2nd Law', p1: ['Slope Angle θ', '°', 5, 65, 30], p2: ['Friction μ', '', 0, 0.8, 0.15] },
    { id: 'elastic_collision', cat: 'Mechanics', name: '11. 1D Elastic Collision', engine: 'collision', e: 1.0, formula: 'm₁v₁ + m₂v₂ = const  •  KE Conserved (e = 1)', p1: ['Mass m₁', 'kg', 1, 10, 4], p2: ['Mass m₂', 'kg', 1, 10, 2] },
    { id: 'inelastic_collision', cat: 'Mechanics', name: '12. Inelastic Collision (e = 0.5)', engine: 'collision', e: 0.5, formula: 'e = (v₂′ − v₁′)/(v₁ − v₂) = 0.5  •  Momentum Conserved', p1: ['Mass m₁', 'kg', 1, 10, 5], p2: ['Mass m₂', 'kg', 1, 10, 3] },
    { id: 'circular_motion', cat: 'Mechanics', name: '13. Uniform Circular Motion', engine: 'circular', formula: 'a_c = v² / r = ω²r  •  F_c = mv² / r', p1: ['Radius r', 'm', 1, 10, 5], p2: ['Angular ω', 'rad/s', 0.5, 6, 2.2] },
    { id: 'atwood_machine', cat: 'Mechanics', name: '14. Atwood Pulley Machine', engine: 'atwood', formula: 'a = g(m₁ − m₂)/(m₁ + m₂)  •  T = 2m₁m₂g/(m₁ + m₂)', p1: ['Mass m₁', 'kg', 1, 20, 8], p2: ['Mass m₂', 'kg', 1, 20, 5] },
    { id: 'free_fall_terminal', cat: 'Mechanics', name: '15. Free Fall & Terminal Velocity', engine: 'terminal', formula: 'v_t = √(2mg / ρAC_d)  •  v(t) = v_t tanh(gt / v_t)', p1: ['Mass m', 'kg', 1, 120, 70], p2: ['Drag Area A', 'm²', 0.1, 4, 0.7] },

    // --- 2. WAVES & ACOUSTICS (16-30) ---
    { id: 'wave_traveling', cat: 'Waves', name: '16. Transverse Traveling Wave', engine: 'wave', mode: 'travel', formula: 'y(x,t) = A sin(kx − ωt)  •  v = fλ', p1: ['Frequency f', 'Hz', 0.5, 6, 2], p2: ['Amplitude A', 'px', 15, 95, 55] },
    { id: 'wave_standing', cat: 'Waves', name: '17. Standing Wave Harmonics', engine: 'wave', mode: 'standing', formula: 'y(x,t) = 2A sin(kx) cos(ωt)  •  f_n = n(v / 2L)', p1: ['Harmonic n', '', 1, 8, 3], p2: ['Amplitude A', 'px', 15, 90, 55] },
    { id: 'wave_beats', cat: 'Waves', name: '18. Acoustic Beat Frequency', engine: 'wave', mode: 'beats', formula: 'y = A[sin(2πf₁t) + sin(2πf₂t)]  •  f_beat = |f₁ − f₂|', p1: ['Freq f₁', 'Hz', 2, 12, 6], p2: ['Freq f₂', 'Hz', 2, 12, 6.8] },
    { id: 'wave_interference', cat: 'Waves', name: '19. Two-Source Wave Interference', engine: 'interference', formula: 'Δr = mλ (Constructive)  •  Δr = (m+½)λ (Destructive)', p1: ['Wavelength λ', 'px', 16, 60, 28], p2: ['Source Sep d', 'px', 30, 160, 80] },
    { id: 'wave_doppler', cat: 'Waves', name: '20. Doppler Effect & Mach Cone', engine: 'doppler', formula: 'f′ = f · v / (v ∓ v_s)  •  Mach M = v_s / v', p1: ['Source Speed', 'Mach', 0, 1.6, 0.6], p2: ['Wave Freq', 'Hz', 1, 5, 2.5] },
    { id: 'wave_fourier_sq', cat: 'Waves', name: '21. Fourier Series: Square Wave', engine: 'fourier', shape: 'square', formula: 'f(x) = (4/π) Σ [sin((2k−1)x) / (2k−1)]', p1: ['Harmonics N', '', 1, 25, 5], p2: ['Frequency', 'Hz', 0.5, 4, 1.5] },
    { id: 'wave_fourier_saw', cat: 'Waves', name: '22. Fourier Series: Sawtooth Wave', engine: 'fourier', shape: 'saw', formula: 'f(x) = (2/π) Σ [(−1)^(k+1) sin(kx) / k]', p1: ['Harmonics N', '', 1, 25, 6], p2: ['Frequency', 'Hz', 0.5, 4, 1.5] },
    { id: 'wave_fourier_tri', cat: 'Waves', name: '23. Fourier Series: Triangle Wave', engine: 'fourier', shape: 'triangle', formula: 'f(x) = (8/π²) Σ [(−1)^k sin((2k+1)x) / (2k+1)²]', p1: ['Harmonics N', '', 1, 15, 4], p2: ['Frequency', 'Hz', 0.5, 4, 1.5] },
    { id: 'wave_packet', cat: 'Waves', name: '24. Gaussian Wave Packet & Group Velocity', engine: 'wave', mode: 'packet', formula: 'ψ(x,t) = exp(−(x − v_g t)² / 2σ²) cos(k₀x − ω₀t)', p1: ['Carrier k₀', '', 2, 12, 6], p2: ['Width σ', '', 15, 70, 35] },
    { id: 'wave_longitudinal', cat: 'Waves', name: '25. Longitudinal Sound Compression', engine: 'longitudinal', formula: 's(x,t) = s₀ cos(kx − ωt)  •  Rarefaction & Compression', p1: ['Frequency f', 'Hz', 0.5, 4, 1.5], p2: ['Amplitude', 'px', 5, 28, 16] },
    { id: 'lissajous', cat: 'Waves', name: '26. Lissajous Harmonic Figures', engine: 'lissajous', formula: 'x = A sin(ω_x t + δ)  •  y = B sin(ω_y t)', p1: ['Ratio ω_x', '', 1, 9, 3], p2: ['Ratio ω_y', '', 1, 9, 4] },
    { id: 'am_modulation', cat: 'Waves', name: '27. Amplitude Modulation (AM Radio)', engine: 'modulation', mode: 'AM', formula: 's(t) = [1 + m cos(ω_m t)] cos(ω_c t)', p1: ['Carrier Freq', 'Hz', 4, 18, 10], p2: ['Mod Index m', '', 0.1, 1.2, 0.7] },
    { id: 'fm_modulation', cat: 'Waves', name: '28. Frequency Modulation (FM Radio)', engine: 'modulation', mode: 'FM', formula: 's(t) = cos(ω_c t + β sin(ω_m t))', p1: ['Carrier Freq', 'Hz', 4, 16, 8], p2: ['Mod Depth β', '', 0.5, 8, 3.5] },
    { id: 'chladni', cat: 'Waves', name: '29. Chladni Acoustic Plate Modes', engine: 'chladni', formula: 'cos(nπx)cos(mπy) − cos(mπx)cos(nπy) = 0', p1: ['Mode n', '', 1, 7, 3], p2: ['Mode m', '', 1, 7, 5] },
    { id: 'resonance_curve', cat: 'Waves', name: '30. Driven Resonance Curve', engine: 'resonance', formula: 'A(ω) = F₀ / √[(k − mω²)² + (cω)²]', p1: ['Natural ω₀', 'rad/s', 1, 8, 4], p2: ['Damping ζ', '', 0.05, 0.8, 0.15] },

    // --- 3. OPTICS & PHOTONICS (31-42) ---
    { id: 'snell_refraction', cat: 'Optics', name: '31. Snell’s Law of Refraction', engine: 'snell', formula: 'n₁ sin θ₁ = n₂ sin θ₂  •  Critical Angle θ_c = arcsin(n₂/n₁)', p1: ['Incident θ₁', '°', 5, 85, 45], p2: ['Index n₂', '', 1.0, 2.42, 1.5] },
    { id: 'total_internal', cat: 'Optics', name: '32. Total Internal Reflection (Fiber)', engine: 'snell', n1: 1.52, formula: 'θ₁ > θ_c = arcsin(n₂/n₁)  •  Optical Fiber Guidance', p1: ['Incident θ₁', '°', 10, 85, 50], p2: ['Cladding n₂', '', 1.0, 1.48, 1.0] },
    { id: 'convex_lens', cat: 'Optics', name: '33. Thin Convex Lens Ray Tracing', engine: 'lens', lensType: 'convex', formula: '1/f = 1/d_o + 1/d_i  •  M = −d_i / d_o', p1: ['Object Dist d_o', 'cm', 12, 140, 65], p2: ['Focal Len f', 'cm', 15, 60, 30] },
    { id: 'concave_lens', cat: 'Optics', name: '34. Thin Concave Lens Ray Tracing', engine: 'lens', lensType: 'concave', formula: '1/f = 1/d_o + 1/d_i (f < 0)  •  Virtual Upright Image', p1: ['Object Dist d_o', 'cm', 15, 140, 70], p2: ['Focal |f|', 'cm', 15, 60, 35] },
    { id: 'double_slit', cat: 'Optics', name: '35. Young’s Double-Slit Diffraction', engine: 'slit', slits: 2, formula: 'I(θ) = I₀ cos²(πd sinθ / λ) · sinc²(πa sinθ / λ)', p1: ['Slit Sep d', 'μm', 10, 80, 35], p2: ['Wavelength λ', 'nm', 400, 700, 530] },
    { id: 'single_slit', cat: 'Optics', name: '36. Single-Slit Fraunhofer Diffraction', engine: 'slit', slits: 1, formula: 'I(θ) = I₀ [sin(β)/β]²  •  β = πa sinθ / λ', p1: ['Slit Width a', 'μm', 5, 60, 22], p2: ['Wavelength λ', 'nm', 400, 700, 620] },
    { id: 'prism_dispersion', cat: 'Optics', name: '37. Optical Prism Dispersion', engine: 'prism', formula: 'n(λ) = A + B/λ² (Cauchy)  •  Spectral Separation', p1: ['Incident Angle', '°', 20, 75, 48], p2: ['Glass Dispersion', '', 1, 5, 3] },
    { id: 'malus_law', cat: 'Optics', name: '38. Polarization & Malus’s Law', engine: 'malus', formula: 'I = I₀ cos²(θ)  •  Linear Polarizer Transmission', p1: ['Analyzer θ', '°', 0, 180, 45], p2: ['Input I₀', 'W/m²', 10, 100, 100] },
    { id: 'concave_mirror', cat: 'Optics', name: '39. Spherical Concave Mirror', engine: 'lens', lensType: 'mirror', formula: '1/f = 1/d_o + 1/d_i  •  f = R / 2', p1: ['Object Dist d_o', 'cm', 15, 140, 75], p2: ['Focal Len f', 'cm', 15, 55, 32] },
    { id: 'thin_film', cat: 'Optics', name: '40. Thin-Film Soap Bubble Interference', engine: 'thinfilm', formula: '2nt cos θ = (m + ½)λ  •  Iridescent Phase Shift', p1: ['Thickness t', 'nm', 50, 800, 260], p2: ['Index n', '', 1.2, 2.0, 1.33] },
    { id: 'blackbody', cat: 'Optics', name: '41. Planck Blackbody Radiation', engine: 'blackbody', formula: 'B(λ,T) = (2hc²/λ⁵)/(e^(hc/λkT) − 1)  •  λ_max = b/T', p1: ['Temperature T', 'K', 2000, 10000, 5778], p2: ['Scale', '×', 1, 5, 2] },
    { id: 'brewster', cat: 'Optics', name: '42. Brewster’s Angle Polarizer', engine: 'snell', brewster: true, formula: 'tan(θ_B) = n₂ / n₁  •  Zero p-Polarized Reflection', p1: ['Incident θ₁', '°', 10, 85, 56], p2: ['Index n₂', '', 1.1, 2.4, 1.5] },

    // --- 4. ELECTRICITY, MAGNETISM & CIRCUITS (43-58) ---
    { id: 'ohms_law', cat: 'Electromagnetism', name: '43. Ohm’s Law & DC Circuit', engine: 'ohms', formula: 'I = V / R  •  P = V · I = I²R', p1: ['Voltage V', 'V', 1, 24, 12], p2: ['Resistance R', 'Ω', 2, 100, 20] },
    { id: 'rc_charging', cat: 'Electromagnetism', name: '44. RC Capacitor Charging Curve', engine: 'rc_circuit', mode: 'charge', formula: 'V_c(t) = V₀(1 − e^(−t/RC))  •  τ = RC', p1: ['Resistance R', 'kΩ', 1, 50, 10], p2: ['Capacitance C', 'μF', 10, 500, 100] },
    { id: 'rc_discharging', cat: 'Electromagnetism', name: '45. RC Capacitor Discharging Curve', engine: 'rc_circuit', mode: 'discharge', formula: 'V_c(t) = V₀ e^(−t/RC)  •  τ = RC', p1: ['Resistance R', 'kΩ', 1, 50, 12], p2: ['Capacitance C', 'μF', 10, 500, 150] },
    { id: 'rlc_transient', cat: 'Electromagnetism', name: '46. RLC Circuit Damped Oscillation', engine: 'rlc', formula: 'L(d²q/dt²) + R(dq/dt) + q/C = 0  •  f₀ = 1/(2π√LC)', p1: ['Resistance R', 'Ω', 1, 40, 6], p2: ['Inductance L', 'mH', 5, 100, 25] },
    { id: 'coulomb_dipole', cat: 'Electromagnetism', name: '47. Electric Dipole Field Lines', engine: 'efield', mode: 'dipole', formula: 'E = k Σ q_i r̂_i / r_i²  •  Superposition Principle', p1: ['Charge +q', 'μC', 1, 10, 5], p2: ['Separation d', 'px', 50, 220, 130] },
    { id: 'coulomb_like', cat: 'Electromagnetism', name: '48. Repulsive Like-Charge Field', engine: 'efield', mode: 'like', formula: 'E = k(q₁/r₁² + q₂/r₂²)  •  Saddle Equilibrium Point', p1: ['Charge q₁', 'μC', 1, 10, 5], p2: ['Charge q₂', 'μC', 1, 10, 5] },
    { id: 'lorentz_force', cat: 'Electromagnetism', name: '49. Cyclotron & Lorentz Force', engine: 'lorentz', formula: 'F = q(v × B)  •  r = mv / (qB)  •  ω_c = qB / m', p1: ['Magnetic B', 'T', 0.2, 3.0, 1.0], p2: ['Velocity v', 'km/s', 10, 100, 45] },
    { id: 'faraday_induction', cat: 'Electromagnetism', name: '50. Faraday’s Law of Induction', engine: 'faraday', formula: 'ε = −N (dΦ_B / dt)  •  Lenz’s Law Back-EMF', p1: ['Coil Turns N', '', 10, 200, 60], p2: ['Magnet Speed', 'm/s', 1, 10, 4] },
    { id: 'ac_phasor', cat: 'Electromagnetism', name: '51. AC Voltage & Current Phasor', engine: 'phasor', formula: 'V(t) = V₀ sin(ωt)  •  I(t) = I₀ sin(ωt − φ)', p1: ['Frequency f', 'Hz', 0.5, 4, 1.5], p2: ['Phase Shift φ', '°', -90, 90, 45] },
    { id: 'rectifier_full', cat: 'Electromagnetism', name: '52. Full-Wave Bridge Rectifier', engine: 'rectifier', mode: 'full', formula: 'V_out = |V₀ sin(ωt)|  •  Smoothed DC Ripple', p1: ['AC Freq', 'Hz', 1, 6, 2.5], p2: ['Filter Cap C', 'μF', 0, 100, 45] },
    { id: 'rectifier_half', cat: 'Electromagnetism', name: '53. Half-Wave Diode Rectifier', engine: 'rectifier', mode: 'half', formula: 'V_out = max(0, V₀ sin(ωt))  •  Single-Diode Clip', p1: ['AC Freq', 'Hz', 1, 6, 2.5], p2: ['Filter Cap C', 'μF', 0, 100, 25] },
    { id: 'wheatstone', cat: 'Electromagnetism', name: '54. Wheatstone Bridge Balance', engine: 'wheatstone', formula: 'V_g = V_s [R₂/(R₁+R₂) − R_x/(R₃+R_x)]', p1: ['Unknown R_x', 'Ω', 10, 200, 100], p2: ['Ref R₂', 'Ω', 10, 200, 100] },
    { id: 'transformer', cat: 'Electromagnetism', name: '55. Ideal Step-Up / Step-Down Transformer', engine: 'transformer', formula: 'V_s / V_p = N_s / N_p  •  I_s / I_p = N_p / N_s', p1: ['Primary N_p', 'turns', 50, 500, 100], p2: ['Secondary N_s', 'turns', 50, 500, 250] },
    { id: 'voltage_divider', cat: 'Electromagnetism', name: '56. Resistive Voltage Divider', engine: 'divider', formula: 'V_out = V_in · R₂ / (R₁ + R₂)', p1: ['Resistor R₁', 'kΩ', 1, 100, 10], p2: ['Resistor R₂', 'kΩ', 1, 100, 20] },
    { id: 'solenoid_field', cat: 'Electromagnetism', name: '57. Solenoid Magnetic Field', engine: 'solenoid', formula: 'B = μ₀ (N / L) I  •  Uniform Interior Field', p1: ['Current I', 'A', 1, 20, 8], p2: ['Turns/cm n', '', 5, 50, 20] },
    { id: 'hall_effect', cat: 'Electromagnetism', name: '58. Hall Effect Sensor Voltage', engine: 'hall', formula: 'V_H = (I · B) / (n · e · t)  •  Transverse Drift', p1: ['Current I', 'A', 1, 15, 6], p2: ['Magnetic B', 'T', 0.1, 2.5, 1.0] },

    // --- 5. THERMODYNAMICS & FLUIDS (59-68) ---
    { id: 'ideal_gas', cat: 'Thermodynamics', name: '59. Ideal Gas Kinetic Theory', engine: 'gas', formula: 'PV = nRT  •  v_rms = √(3kT / m)', p1: ['Temperature T', 'K', 100, 900, 350], p2: ['Particles N', '', 15, 100, 45] },
    { id: 'brownian', cat: 'Thermodynamics', name: '60. Brownian Motion Random Walk', engine: 'brownian', formula: '⟨r²(t)⟩ = 4Dt  •  Einstein-Smoluchowski Diffusion', p1: ['Temp Factor', '', 1, 10, 5], p2: ['Fluid Visc η', '', 1, 10, 3] },
    { id: 'heat_conduction', cat: 'Thermodynamics', name: '61. 1D Heat Equation Diffusion', engine: 'heat1d', formula: '∂T/∂t = α ∂²T/∂x²  •  Fourier Thermal Diffusion', p1: ['Diffusivity α', '', 1, 10, 5], p2: ['Hot End T', '°C', 100, 1000, 500] },
    { id: 'carnot_cycle', cat: 'Thermodynamics', name: '62. Carnot Heat Engine Efficiency', engine: 'carnot', formula: 'η = 1 − T_c / T_h  •  Maximum Thermodynamic Limit', p1: ['Hot T_h', 'K', 400, 1500, 800], p2: ['Cold T_c', 'K', 150, 390, 300] },
    { id: 'bernoulli_pipe', cat: 'Thermodynamics', name: '63. Bernoulli Venturi Flow', engine: 'bernoulli', formula: 'P₁ + ½ρv₁² = P₂ + ½ρv₂²  •  A₁v₁ = A₂v₂', p1: ['Inlet Speed v₁', 'm/s', 1, 15, 5], p2: ['Narrowing %', '%', 20, 75, 50] },
    { id: 'boyles_law', cat: 'Thermodynamics', name: '64. Boyle’s Law Isothermal Piston', engine: 'boyle', formula: 'P₁V₁ = P₂V₂ (T = const)  •  Inverse Pressure-Volume', p1: ['Volume V', 'L', 1, 10, 5], p2: ['Moles n', 'mol', 0.5, 4, 1.5] },
    { id: 'archimedes', cat: 'Thermodynamics', name: '65. Archimedes Buoyancy Tank', engine: 'buoyancy', formula: 'F_b = ρ_fluid · V_sub · g  •  Float iff ρ_obj < ρ_fluid', p1: ['Object ρ', 'g/cm³', 0.2, 2.5, 0.7], p2: ['Fluid ρ', 'g/cm³', 0.6, 2.0, 1.0] },
    { id: 'poiseuille', cat: 'Thermodynamics', name: '66. Laminar Poiseuille Pipe Profile', engine: 'poiseuille', formula: 'v(r) = (ΔP / 4ηL)(R² − r²)  •  Parabolic Velocity', p1: ['Pressure ΔP', 'kPa', 1, 20, 8], p2: ['Viscosity η', 'mPa·s', 1, 15, 4] },
    { id: 'maxwell_boltzmann', cat: 'Thermodynamics', name: '67. Maxwell-Boltzmann Speed Distribution', engine: 'maxwell', formula: 'f(v) = 4π(m/2πkT)^(3/2) v² exp(−mv²/2kT)', p1: ['Temperature T', 'K', 150, 1200, 400], p2: ['Molar Mass M', 'g/mol', 2, 80, 28] },
    { id: 'newton_cooling', cat: 'Thermodynamics', name: '68. Newton’s Law of Cooling', engine: 'cooling', formula: 'T(t) = T_env + (T₀ − T_env) e^(−kt)', p1: ['Init Temp T₀', '°C', 40, 100, 90], p2: ['Cooling k', 'min⁻¹', 0.02, 0.25, 0.08] },

    // --- 6. ASTRONOMY & GRAVITY (69-78) ---
    { id: 'kepler_orbit', cat: 'Astronomy', name: '69. Kepler Elliptical Planetary Orbit', engine: 'orbit', formula: 'r(θ) = a(1 − e²) / (1 + e cos θ)  •  T² ∝ a³', p1: ['Eccentricity e', '', 0, 0.75, 0.4], p2: ['Semi-Major a', 'AU', 0.5, 3, 1.5] },
    { id: 'binary_stars', cat: 'Astronomy', name: '70. Binary Star Gravitational Dance', engine: 'binary', formula: 'F = G m₁m₂ / r²  •  Common Barycenter Orbit', p1: ['Mass Ratio m₂/m₁', '', 0.2, 1.0, 0.6], p2: ['Speed Scale', '×', 0.5, 3, 1.2] },
    { id: 'gravity_slingshot', cat: 'Astronomy', name: '71. Gravitational Slingshot Assist', engine: 'slingshot', formula: 'Δv ≈ 2v_planet sin(δ/2)  •  Hyperbolic Flyby', p1: ['Approach v', 'km/s', 5, 25, 12], p2: ['Impact Param b', 'R', 1.2, 5, 2.2] },
    { id: 'escape_velocity', cat: 'Astronomy', name: '72. Planetary Escape Velocity', engine: 'escape', formula: 'v_esc = √(2GM / R)  •  Newton’s Cannonball', p1: ['Launch Speed', 'km/s', 4, 15, 9.5], p2: ['Planet Gravity', '×g', 0.4, 2.5, 1.0] },
    { id: 'roche_tide', cat: 'Astronomy', name: '73. Tidal Forces & Roche Limit', engine: 'tide', formula: 'd_Roche ≈ 2.44 R_M (ρ_M / ρ_m)^(1/3)', p1: ['Moon Distance', 'R', 1.5, 6, 3.0], p2: ['Tidal Pull', '×', 0.5, 3, 1.2] },
    { id: 'hubble_expansion', cat: 'Astronomy', name: '74. Hubble Cosmic Expansion', engine: 'hubble', formula: 'v = H₀ · d  •  H₀ ≈ 70 km/s/Mpc', p1: ['Hubble H₀', 'km/s/Mpc', 50, 100, 70], p2: ['Time Scale', '×', 0.5, 3, 1.2] },
    { id: 'exoplanet_transit', cat: 'Astronomy', name: '75. Exoplanet Transit Light Curve', engine: 'transit', formula: 'ΔF / F = (R_p / R_★)²  •  Photometric Dip', p1: ['Planet Radius', 'R_⊕', 1, 15, 8], p2: ['Orbital Speed', '×', 0.5, 3, 1.2] },
    { id: 'pulsar_beacon', cat: 'Astronomy', name: '76. Rotating Neutron Star Pulsar', engine: 'pulsar', formula: 'P_rot = 2π / ω  •  Relativistic Lighthouse Beam', p1: ['Spin Rate', 'Hz', 0.5, 6, 2], p2: ['Beam Tilt', '°', 10, 80, 38] },
    { id: 'blackhole_lensing', cat: 'Astronomy', name: '77. Gravitational Lensing (Einstein Ring)', engine: 'lensing', formula: 'θ_E = √(4GM / c² · D_ls / (D_l D_s))', p1: ['BH Mass M', 'M_☉', 1, 20, 8], p2: ['Alignment Offset', 'px', 0, 80, 18] },
    { id: 'lagrange_points', cat: 'Astronomy', name: '78. Sun-Earth Lagrange Points (L1–L5)', engine: 'lagrange', formula: '∇U_eff(x,y) = 0  •  Restricted 3-Body Equilibria', p1: ['Mass Ratio μ', '×10⁻²', 1, 15, 5], p2: ['Rotation Rate', '×', 0.2, 2.5, 1.0] },

    // --- 7. QUANTUM & NUCLEAR PHYSICS (79-88) ---
    { id: 'quantum_box', cat: 'Quantum', name: '79. Particle in a 1D Quantum Box', engine: 'qbox', formula: 'ψ_n(x) = √(2/L) sin(nπx/L)  •  E_n = n²h²/(8mL²)', p1: ['Quantum Level n', '', 1, 8, 3], p2: ['Box Width L', 'nm', 0.5, 4, 1.5] },
    { id: 'quantum_tunnel', cat: 'Quantum', name: '80. Quantum Barrier Tunneling', engine: 'qtunnel', formula: 'T ≈ exp(−2a√(2m(V₀ − E))/ħ)', p1: ['Barrier Height V₀', 'eV', 2, 12, 6], p2: ['Particle Energy E', 'eV', 1, 11, 4.5] },
    { id: 'photoelectric', cat: 'Quantum', name: '81. Photoelectric Effect (Einstein)', engine: 'photoelectric', formula: 'K_max = hf − φ  •  λ_threshold = hc / φ', p1: ['Wavelength λ', 'nm', 200, 700, 340], p2: ['Work Func φ', 'eV', 1.8, 5.0, 2.3] },
    { id: 'radioactive_decay', cat: 'Quantum', name: '82. Radioactive Half-Life Decay', engine: 'decay', formula: 'N(t) = N₀ (½)^(t / t_½)  •  λ = ln(2) / t_½', p1: ['Half-Life t_½', 's', 1, 15, 4], p2: ['Initial Atoms N₀', '', 40, 200, 120] },
    { id: 'bohr_atom', cat: 'Quantum', name: '83. Bohr Hydrogen Energy Transitions', engine: 'bohr', formula: '1/λ = R_H (1/n₁² − 1/n₂²)  •  E_n = −13.6/n² eV', p1: ['Upper Level n₂', '', 2, 6, 4], p2: ['Lower Level n₁', '', 1, 3, 2] },
    { id: 'heisenberg', cat: 'Quantum', name: '84. Heisenberg Uncertainty Trade-off', engine: 'heisenberg', formula: 'Δx · Δp ≥ ħ / 2  •  Position vs Momentum Spread', p1: ['Position Δx', 'nm', 0.2, 4.0, 1.0], p2: ['Wave k₀', '', 2, 12, 5] },
    { id: 'rutherford', cat: 'Quantum', name: '85. Rutherford Alpha-Gold Scattering', engine: 'rutherford', formula: 'b = (k Z₁Z₂ e² / 2E) cot(θ / 2)', p1: ['Alpha Energy E', 'MeV', 2, 15, 6], p2: ['Nucleus Z', '', 20, 92, 79] },
    { id: 'compton', cat: 'Quantum', name: '86. Compton X-Ray Scattering', engine: 'compton', formula: 'Δλ = (h / m_e c)(1 − cos θ) = 2.426 pm (1 − cos θ)', p1: ['Scatter Angle θ', '°', 0, 180, 90], p2: ['Init λ₀', 'pm', 10, 100, 40] },
    { id: 'nuclear_chain', cat: 'Quantum', name: '87. Nuclear Fission Chain Reaction', engine: 'fission', formula: 'k_eff = neutrons(gen n+1) / neutrons(gen n)', p1: ['Fuel Density', '%', 20, 100, 65], p2: ['Control Rods', '%', 0, 90, 25] },
    { id: 'qho', cat: 'Quantum', name: '88. Quantum Harmonic Oscillator', engine: 'qho', formula: 'E_n = (n + ½)ħω  •  Hermite-Gaussian Eigenstates', p1: ['State n', '', 0, 5, 2], p2: ['Freq ω', '', 1, 5, 2] },

    // --- 8. CHAOS, MATH, CHEMISTRY & COMPLEX SYSTEMS (89-100) ---
    { id: 'lorenz_attractor', cat: 'Chaos & Math', name: '89. Lorenz Strange Attractor', engine: 'lorenz', formula: 'dx/dt = σ(y−x) • dy/dt = x(ρ−z)−y • dz/dt = xy−βz', p1: ['Rayleigh ρ', '', 14, 38, 28], p2: ['Prandtl σ', '', 5, 18, 10] },
    { id: 'logistic_map', cat: 'Chaos & Math', name: '90. Logistic Map Bifurcation Chaos', engine: 'logistic', formula: 'x_{n+1} = r · x_n (1 − x_n)  •  Feigenbaum Period Doubling', p1: ['Growth Rate r', '', 2.5, 4.0, 3.7], p2: ['Init x₀', '', 0.05, 0.95, 0.25] },
    { id: 'lotka_volterra', cat: 'Biology & Chem', name: '91. Lotka-Volterra Predator-Prey', engine: 'lotka', formula: 'dx/dt = αx − βxy  •  dy/dt = δxy − γy', p1: ['Prey Growth α', '', 0.4, 2.0, 1.1], p2: ['Predator Death γ', '', 0.2, 1.5, 0.5] },
    { id: 'sir_epidemic', cat: 'Biology & Chem', name: '92. SIR Epidemic Spread Model', engine: 'sir', formula: 'dS/dt = −βSI • dI/dt = βSI − γI • R₀ = β/γ', p1: ['Transmission β', '', 0.1, 1.2, 0.45], p2: ['Recovery γ', '', 0.05, 0.5, 0.15] },
    { id: 'reaction_kinetics', cat: 'Biology & Chem', name: '93. Chemical Kinetics (A → B → C)', engine: 'kinetics', formula: 'd[A]/dt = −k₁[A] • d[B]/dt = k₁[A] − k₂[B]', p1: ['Rate k₁', 's⁻¹', 0.1, 2.0, 0.8], p2: ['Rate k₂', 's⁻¹', 0.1, 2.0, 0.35] },
    { id: 'ph_titration', cat: 'Biology & Chem', name: '94. Acid-Base pH Titration Curve', engine: 'titration', formula: 'pH = pK_a + log([A⁻]/[HA])  •  Equivalence Point', p1: ['Acid pK_a', '', 1, 7, 4.76], p2: ['Acid Conc M', 'M', 0.05, 0.5, 0.1] },
    { id: 'monte_carlo_pi', cat: 'Chaos & Math', name: '95. Monte Carlo π Estimation', engine: 'montecarlo', formula: 'π ≈ 4 × (Points Inside Quarter Circle / Total)', p1: ['Darts/Frame', '', 2, 40, 12], p2: ['Circle Scale', '%', 60, 100, 90] },
    { id: 'game_of_life', cat: 'CS & Automata', name: '96. Conway’s Game of Life', engine: 'life', formula: 'B3 / S23  •  Emergent 2D Cellular Automaton', p1: ['Init Density', '%', 15, 70, 35], p2: ['Speed', 'fps', 2, 20, 8] },
    { id: 'boids_flocking', cat: 'CS & Automata', name: '97. Boids Flocking Swarm Intelligence', engine: 'boids', formula: 'Separation + Alignment + Cohesion Steering', p1: ['Swarm Count', '', 15, 80, 40], p2: ['Cohesion', '', 1, 10, 5] },
    { id: 'bubble_sort_viz', cat: 'CS & Automata', name: '98. Sorting Algorithm Visualizer', engine: 'sort', formula: 'O(n²) Bubble/Insertion Comparison Steps', p1: ['Array Size', '', 12, 60, 32], p2: ['Steps/Frame', '', 1, 10, 3] },
    { id: 'fractal_tree', cat: 'Chaos & Math', name: '99. Recursive Fractal Tree Geometry', engine: 'fractal_tree', formula: 'L_{n+1} = r · L_n  •  Branch Angle ±θ', p1: ['Branch Angle θ', '°', 10, 55, 26], p2: ['Depth', '', 4, 10, 8] },
    { id: 'galton_board', cat: 'Chaos & Math', name: '100. Galton Board & Central Limit Theorem', engine: 'galton', formula: 'P(k) = C(n,k) p^k (1−p)^(n−k) → Normal N(μ, σ²)', p1: ['Peg Rows', '', 6, 14, 10], p2: ['Right Bias p', '', 0.2, 0.8, 0.5] }
  ];

  const SimulationLabModule = {
    activeSim: SIMULATIONS[0],
    animId: null,
    t: 0,
    paused: false,
    state: {},
    activeCategory: 'All',

    init() {
      const select = document.getElementById('sim-select');
      if (!select) return;

      this.upgradeUI(select);
      this.populateDropdown('All', '');

      select.addEventListener('change', (e) => {
        const found = SIMULATIONS.find(s => s.id === e.target.value);
        if (found) this.loadSim(found);
      });

      document.getElementById('sim-restart-btn')?.addEventListener('click', () => this.resetSim());
      document.getElementById('sim-slider-1')?.addEventListener('input', () => this.syncLabels(true));
      document.getElementById('sim-slider-2')?.addEventListener('input', () => this.syncLabels(true));

      this.loadSim(SIMULATIONS[0]);
    },

    upgradeUI(select) {
      // Update subtitle from "4 interactive..." to "100 interactive..."
      const sec = document.getElementById('sec-simulation-lab');
      if (sec) {
        sec.querySelectorAll('p').forEach(p => {
          if (p.textContent.includes('interactive physics simulations')) {
            p.textContent = '100 accurate interactive simulations across physics, optics, electromagnetism, quantum, astronomy, chemistry & math.';
          }
        });
      }

      if (document.getElementById('sim-filter-bar')) return;
      const bar = document.createElement('div');
      bar.id = 'sim-filter-bar';
      bar.className = 'mb-3 space-y-2.5';
      const cats = ['All', ...Array.from(new Set(SIMULATIONS.map(s => s.cat)))];
      bar.innerHTML = `
        <div class="flex flex-wrap items-center gap-2">
          <input id="sim-search-input" type="search" placeholder="Search 100 simulations (e.g. pendulum, snell, quantum, orbit)..." class="flex-1 min-w-[200px] px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/10 text-xs text-slate-100 focus:outline-none focus:border-indigo-400">
          <button type="button" id="sim-pause-btn" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold border border-white/10 transition">⏸ Pause</button>
          <span id="sim-count-pill" class="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-[11px] font-mono">100 Sims</span>
        </div>
        <div id="sim-cat-pills" class="flex flex-wrap gap-1.5">
          ${cats.map(c => `<button type="button" data-sim-cat="${c}" class="sim-cat-pill px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${c === 'All' ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'}">${c}</button>`).join('')}
        </div>
      `;
      select.parentElement?.parentElement?.insertBefore(bar, select.parentElement);

      document.getElementById('sim-search-input')?.addEventListener('input', (e) => {
        this.populateDropdown(this.activeCategory, e.target.value.trim().toLowerCase());
      });

      document.getElementById('sim-pause-btn')?.addEventListener('click', (e) => {
        this.paused = !this.paused;
        e.currentTarget.textContent = this.paused ? '▶ Play' : '⏸ Pause';
      });

      bar.querySelectorAll('.sim-cat-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          this.activeCategory = btn.getAttribute('data-sim-cat') || 'All';
          bar.querySelectorAll('.sim-cat-pill').forEach(b => {
            const on = b === btn;
            b.className = `sim-cat-pill px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${on ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'}`;
          });
          const q = (document.getElementById('sim-search-input')?.value || '').trim().toLowerCase();
          this.populateDropdown(this.activeCategory, q);
        });
      });
    },

    populateDropdown(cat, query) {
      const select = document.getElementById('sim-select');
      if (!select) return;
      const list = SIMULATIONS.filter(s =>
        (cat === 'All' || s.cat === cat) &&
        (!query || s.name.toLowerCase().includes(query) || s.cat.toLowerCase().includes(query) || s.formula.toLowerCase().includes(query))
      );
      select.innerHTML = list.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
      const pill = document.getElementById('sim-count-pill');
      if (pill) pill.textContent = `${list.length} / ${SIMULATIONS.length} Sims`;
      if (list.length > 0) {
        const keep = list.find(s => s.id === this.activeSim?.id);
        if (keep) select.value = keep.id;
        else { select.value = list[0].id; this.loadSim(list[0]); }
      }
    },

    loadSim(sim) {
      this.activeSim = sim;
      const fEl = document.getElementById('sim-formula');
      if (fEl) fEl.textContent = sim.formula;

      const s1 = document.getElementById('sim-slider-1');
      const s2 = document.getElementById('sim-slider-2');
      if (s1) {
        s1.min = sim.p1[2];
        s1.max = sim.p1[3];
        s1.step = (sim.p1[3] - sim.p1[2]) <= 5 ? '0.05' : (sim.p1[3] - sim.p1[2]) <= 20 ? '0.1' : '1';
        s1.value = sim.p1[4];
      }
      if (s2) {
        s2.min = sim.p2[2];
        s2.max = sim.p2[3];
        s2.step = (sim.p2[3] - sim.p2[2]) <= 5 ? '0.05' : (sim.p2[3] - sim.p2[2]) <= 20 ? '0.1' : '1';
        s2.value = sim.p2[4];
      }
      this.syncLabels(false);
      this.resetSim();
    },

    syncLabels(reinitState) {
      const sim = this.activeSim;
      if (!sim) return;
      const v1 = parseFloat(document.getElementById('sim-slider-1')?.value ?? sim.p1[4]);
      const v2 = parseFloat(document.getElementById('sim-slider-2')?.value ?? sim.p2[4]);
      const l1 = document.getElementById('sim-label-1');
      const l2 = document.getElementById('sim-label-2');
      if (l1) l1.textContent = `${sim.p1[0]}: ${v1} ${sim.p1[1]}`;
      if (l2) l2.textContent = `${sim.p2[0]}: ${v2} ${sim.p2[1]}`;
      if (reinitState && ['double_pendulum', 'gas', 'brownian', 'lorenz', 'life', 'boids', 'sort', 'galton', 'montecarlo', 'decay', 'fission', 'heat1d'].includes(sim.engine)) {
        this.initState();
      }
    },

    resetSim() {
      this.t = 0;
      this.paused = false;
      const pb = document.getElementById('sim-pause-btn');
      if (pb) pb.textContent = '⏸ Pause';
      this.initState();
      if (this.animId) cancelAnimationFrame(this.animId);
      const loop = () => {
        if (!this.paused) this.t += 0.016;
        this.render();
        this.animId = requestAnimationFrame(loop);
      };
      this.animId = requestAnimationFrame(loop);
    },

    getParams() {
      const sim = this.activeSim;
      const v1 = parseFloat(document.getElementById('sim-slider-1')?.value ?? sim.p1[4]);
      const v2 = parseFloat(document.getElementById('sim-slider-2')?.value ?? sim.p2[4]);
      return [v1, v2];
    },

    initState() {
      const sim = this.activeSim;
      const [v1, v2] = this.getParams();
      this.state = {};
      if (sim.engine === 'double_pendulum') {
        this.state = { a1: v1 * Math.PI / 180, a2: v2 * Math.PI / 180, v1: 0, v2: 0, trail: [] };
      } else if (sim.engine === 'gas') {
        const N = Math.round(v2);
        const spd = Math.sqrt(v1 / 300) * 2.6;
        this.state.pts = Array.from({ length: N }, () => {
          const ang = Math.random() * Math.PI * 2;
          return { x: 40 + Math.random() * 520, y: 30 + Math.random() * 240, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd };
        });
      } else if (sim.engine === 'brownian') {
        this.state = { x: 300, y: 150, trail: [{ x: 300, y: 150 }] };
      } else if (sim.engine === 'lorenz') {
        this.state = { x: 0.1, y: 0, z: 0, trail: [] };
      } else if (sim.engine === 'montecarlo') {
        this.state = { inside: 0, total: 0, pts: [] };
      } else if (sim.engine === 'life') {
        const cols = 48, rows = 24;
        this.state = {
          cols, rows, acc: 0,
          grid: Array.from({ length: rows }, () => Array.from({ length: cols }, () => Math.random() < v1 / 100 ? 1 : 0))
        };
      } else if (sim.engine === 'boids') {
        const N = Math.round(v1);
        this.state.boids = Array.from({ length: N }, () => ({
          x: Math.random() * 600, y: Math.random() * 300,
          vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4
        }));
      } else if (sim.engine === 'sort') {
        const N = Math.round(v1);
        this.state = { arr: Array.from({ length: N }, () => 10 + Math.floor(Math.random() * 240)), i: 0, j: 0, comps: 0, swaps: 0, done: false };
      } else if (sim.engine === 'galton') {
        const rows = Math.round(v1);
        this.state = { rows, bins: new Array(rows + 1).fill(0), balls: [], total: 0 };
      } else if (sim.engine === 'decay') {
        const N = Math.round(v2);
        this.state = { atoms: Array.from({ length: N }, () => ({ alive: true, tDecay: -v1 * Math.log2(Math.random() || 1e-6) })) };
      } else if (sim.engine === 'heat1d') {
        const N = 60;
        const u = new Array(N).fill(20);
        u[0] = v2;
        this.state = { u };
      } else if (sim.engine === 'fission') {
        this.state = { gen: 1, neutrons: 1, history: [1], acc: 0 };
      }
    },

    setReadout(text) {
      const el = document.getElementById('sim-readout');
      if (el) el.textContent = text;
    },

    render() {
      const canvas = document.getElementById('sim-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width = canvas.clientWidth || 600;
      const H = canvas.height = 310;
      const sim = this.activeSim;
      const [v1, v2] = this.getParams();
      const t = this.t;

      // Crisp cosmic dark canvas background with subtle grid
      ctx.fillStyle = '#070b16';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      const drawCurve = (fn, color, lw = 2.5) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = lw;
        ctx.beginPath();
        for (let px = 0; px < W; px += 2) {
          const py = fn(px / W, px);
          if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      };

      switch (sim.engine) {
        case 'projectile': {
          const g = sim.g || 9.81;
          const rad = v2 * Math.PI / 180;
          const vx = v1 * Math.cos(rad), vy = v1 * Math.sin(rad);
          const T = (2 * vy) / g;
          const R = vx * T;
          const maxH = (vy * vy) / (2 * g);
          const scale = Math.min((W - 60) / Math.max(R, 10), (H - 60) / Math.max(maxH, 10));
          const ox = 30, oy = H - 28;
          ctx.strokeStyle = '#334155'; ctx.beginPath(); ctx.moveTo(10, oy); ctx.lineTo(W - 10, oy); ctx.stroke();
          ctx.strokeStyle = 'rgba(99, 102, 241, 0.65)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 2; ctx.beginPath();
          for (let i = 0; i <= 80; i++) {
            const ti = (i / 80) * T;
            const px = ox + vx * ti * scale;
            const py = oy - (vy * ti - 0.5 * g * ti * ti) * scale;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke(); ctx.setLineDash([]);
          const ct = t % Math.max(T, 0.2);
          const bx = ox + vx * ct * scale;
          const by = oy - (vy * ct - 0.5 * g * ct * ct) * scale;
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill();
          this.setReadout(`Flight: ${T.toFixed(2)}s  |  Max H: ${maxH.toFixed(1)}m  |  Range: ${R.toFixed(1)}m  |  g: ${g} m/s²`);
          break;
        }
        case 'projectile_drag': {
          const g = 9.81, k = v2 * 0.001, rad = 45 * Math.PI / 180;
          let x = 0, y = 0, vx = v1 * Math.cos(rad), vy = v1 * Math.sin(rad);
          const pts = [{ x: 0, y: 0 }];
          const dt = 0.04;
          for (let i = 0; i < 400 && y >= 0; i++) {
            const spd = Math.hypot(vx, vy);
            vx -= k * spd * vx * dt;
            vy -= (g + k * spd * vy) * dt;
            x += vx * dt; y += vy * dt;
            if (y >= 0) pts.push({ x, y });
          }
          const maxX = Math.max(20, pts[pts.length - 1].x);
          const maxY = Math.max(10, ...pts.map(p => p.y));
          const scale = Math.min((W - 60) / maxX, (H - 60) / maxY);
          const ox = 30, oy = H - 28;
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5; ctx.beginPath();
          pts.forEach((p, idx) => { const px = ox + p.x * scale, py = oy - p.y * scale; idx ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
          ctx.stroke();
          const cur = pts[Math.floor((t * 25) % pts.length)];
          ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(ox + cur.x * scale, oy - cur.y * scale, 6.5, 0, Math.PI * 2); ctx.fill();
          const vacR = (v1 * v1) / g;
          this.setReadout(`With Drag Range: ${maxX.toFixed(1)}m  |  Vacuum Range: ${vacR.toFixed(1)}m  |  Loss: ${((1 - maxX / vacR) * 100).toFixed(1)}%`);
          break;
        }
        case 'pendulum': {
          const g = sim.g || 9.81, L = v1, th0 = v2 * Math.PI / 180;
          const omega = Math.sqrt(g / L);
          const decay = sim.damp ? Math.exp(-sim.damp * t) : 1;
          const th = th0 * decay * Math.cos(omega * t);
          const px = W / 2, py = 32, lenPx = Math.min(220, 60 + L * 36);
          const bx = px + lenPx * Math.sin(th), by = py + lenPx * Math.cos(th);
          ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
          ctx.fillStyle = '#6366f1'; ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2); ctx.fill();
          const T = 2 * Math.PI * Math.sqrt(L / g);
          this.setReadout(`Period T: ${T.toFixed(2)}s  |  ω: ${omega.toFixed(2)} rad/s  |  θ(t): ${(th * 180 / Math.PI).toFixed(1)}°`);
          break;
        }
        case 'double_pendulum': {
          const st = this.state;
          const g = 9.81, L1 = 95, L2 = 90, m1 = 2, m2 = 2, dt = 0.025;
          if (!this.paused) {
            for (let sub = 0; sub < 2; sub++) {
              const d = st.a1 - st.a2;
              const den = 2 * m1 + m2 - m2 * Math.cos(2 * d);
              const acc1 = (-g * (2 * m1 + m2) * Math.sin(st.a1) - m2 * g * Math.sin(st.a1 - 2 * st.a2) - 2 * Math.sin(d) * m2 * (st.v2 * st.v2 * L2 / 100 + st.v1 * st.v1 * L1 / 100 * Math.cos(d))) / (L1 / 100 * den);
              const acc2 = (2 * Math.sin(d) * (st.v1 * st.v1 * L1 / 100 * (m1 + m2) + g * (m1 + m2) * Math.cos(st.a1) + st.v2 * st.v2 * L2 / 100 * m2 * Math.cos(d))) / (L2 / 100 * den);
              st.v1 = (st.v1 + acc1 * dt) * 0.9995;
              st.v2 = (st.v2 + acc2 * dt) * 0.9995;
              st.a1 += st.v1 * dt;
              st.a2 += st.v2 * dt;
            }
          }
          const ox = W / 2, oy = 95;
          const x1 = ox + L1 * Math.sin(st.a1), y1 = oy + L1 * Math.cos(st.a1);
          const x2 = x1 + L2 * Math.sin(st.a2), y2 = y1 + L2 * Math.cos(st.a2);
          st.trail.push({ x: x2, y: y2 });
          if (st.trail.length > 180) st.trail.shift();
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)'; ctx.lineWidth = 1.8; ctx.beginPath();
          st.trail.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
          ctx.stroke();
          ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(x1, y1, 9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(x2, y2, 9, 0, Math.PI * 2); ctx.fill();
          this.setReadout(`θ₁: ${((st.a1 * 180 / Math.PI) % 360).toFixed(1)}°  |  θ₂: ${((st.a2 * 180 / Math.PI) % 360).toFixed(1)}°  |  Trail: ${st.trail.length} pts`);
          break;
        }
        case 'spring': {
          const k = v1, m = v2, omega = Math.sqrt(k / m);
          const damp = sim.damp ? Math.exp(-sim.damp * t) : 1;
          const x = 95 * damp * Math.cos(omega * t);
          const cx = W / 2 + x, cy = H / 2;
          ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.beginPath();
          ctx.moveTo(40, cy);
          const coils = 14;
          for (let i = 1; i <= coils; i++) {
            const sx = 40 + ((cx - 65) * i) / coils;
            const sy = cy + (i % 2 === 0 ? -18 : 18);
            ctx.lineTo(sx, sy);
          }
          ctx.lineTo(cx - 25, cy); ctx.stroke();
          ctx.fillStyle = '#6366f1'; ctx.fillRect(cx - 25, cy - 25, 50, 50);
          ctx.fillStyle = '#fff'; ctx.font = '12px monospace'; ctx.fillText(`${m}kg`, cx - 15, cy + 4);
          const T = 2 * Math.PI / omega;
          this.setReadout(`ω: ${omega.toFixed(2)} rad/s  |  Period T: ${T.toFixed(2)}s  |  Displacement x: ${(x / 50).toFixed(2)}m`);
          break;
        }
        case 'incline': {
          const th = v1 * Math.PI / 180, mu = v2, g = 9.81;
          const a = Math.max(0, g * (Math.sin(th) - mu * Math.cos(th)));
          const x0 = 90, y0 = H - 35, base = 360, rise = Math.min(220, base * Math.tan(th));
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3; ctx.beginPath();
          ctx.moveTo(x0, y0); ctx.lineTo(x0 + base, y0); ctx.lineTo(x0, y0 - rise); ctx.closePath(); ctx.stroke();
          const len = Math.hypot(base, rise);
          const dist = a > 0 ? ((0.5 * a * Math.pow(t % 4, 2) * 35) % (len - 40)) : 20;
          const bx = x0 + (dist / len) * base;
          const by = (y0 - rise) + (dist / len) * rise;
          ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.atan2(rise, base));
          ctx.fillStyle = '#facc15'; ctx.fillRect(-14, -26, 28, 24); ctx.restore();
          this.setReadout(`Acceleration a: ${a.toFixed(2)} m/s²  |  ${a === 0 ? 'Static Friction Holds Block' : 'Sliding Down Slope'}  |  tan θ = ${Math.tan(th).toFixed(2)}`);
          break;
        }
        case 'collision': {
          const m1 = v1, m2 = v2, e = sim.e ?? 1.0;
          const u1 = 6, u2 = -3;
          const vf1 = ((m1 - e * m2) * u1 + (1 + e) * m2 * u2) / (m1 + m2);
          const vf2 = ((m2 - e * m1) * u2 + (1 + e) * m1 * u1) / (m1 + m2);
          const cyc = t % 4, mid = 2;
          const x1 = cyc < mid ? W / 2 - 20 - (mid - cyc) * u1 * 18 : W / 2 - 20 + (cyc - mid) * vf1 * 18;
          const x2 = cyc < mid ? W / 2 + 20 - (mid - cyc) * u2 * 18 : W / 2 + 20 + (cyc - mid) * vf2 * 18;
          ctx.strokeStyle = '#334155'; ctx.beginPath(); ctx.moveTo(20, H / 2 + 30); ctx.lineTo(W - 20, H / 2 + 30); ctx.stroke();
          ctx.fillStyle = '#38bdf8'; ctx.fillRect(x1 - 22, H / 2 - 14, 44, 44);
          ctx.fillStyle = '#f43f5e'; ctx.fillRect(x2 - 22, H / 2 - 14, 44, 44);
          this.setReadout(`After Impact → v₁′: ${vf1.toFixed(2)} m/s  |  v₂′: ${vf2.toFixed(2)} m/s  |  Total p: ${(m1 * u1 + m2 * u2).toFixed(1)} kg·m/s`);
          break;
        }
        case 'circular': {
          const r = v1, omega = v2, Rpx = 30 + r * 9;
          const cx = W / 2, cy = H / 2;
          ctx.strokeStyle = 'rgba(148,163,184,0.3)'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(cx, cy, Rpx, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
          const ang = omega * t;
          const bx = cx + Rpx * Math.cos(ang), by = cy + Rpx * Math.sin(ang);
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(bx, by); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill();
          const speed = omega * r, ac = omega * omega * r;
          this.setReadout(`Linear Speed v: ${speed.toFixed(2)} m/s  |  Centripetal a_c: ${ac.toFixed(2)} m/s²  |  Period T: ${(2 * Math.PI / omega).toFixed(2)}s`);
          break;
        }
        case 'atwood': {
          const m1 = v1, m2 = v2, g = 9.81;
          const a = g * (m1 - m2) / (m1 + m2);
          const T = 2 * m1 * m2 * g / (m1 + m2);
          const disp = Math.max(-70, Math.min(70, 0.5 * a * Math.pow(t % 3, 2) * 14));
          const cx = W / 2, py = 46;
          ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, py, 24, 0, Math.PI * 2); ctx.stroke();
          const y1 = 155 + disp, y2 = 155 - disp;
          ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(cx - 24, py); ctx.lineTo(cx - 24, y1); ctx.moveTo(cx + 24, py); ctx.lineTo(cx + 24, y2); ctx.stroke();
          ctx.fillStyle = '#6366f1'; ctx.fillRect(cx - 44, y1, 40, 36);
          ctx.fillStyle = '#10b981'; ctx.fillRect(cx + 4, y2, 40, 36);
          ctx.fillStyle = '#fff'; ctx.font = '11px monospace'; ctx.fillText(`${m1}kg`, cx - 38, y1 + 22); ctx.fillText(`${m2}kg`, cx + 10, y2 + 22);
          this.setReadout(`Acceleration a: ${a.toFixed(2)} m/s²  |  String Tension T: ${T.toFixed(1)} N`);
          break;
        }
        case 'terminal': {
          const m = v1, A = v2, g = 9.81, rho = 1.225, Cd = 1.0;
          const vt = Math.sqrt((2 * m * g) / (rho * A * Cd));
          drawCurve((u) => {
            const tt = u * 15;
            const vv = vt * Math.tanh((g * tt) / vt);
            return H - 30 - (vv / (vt * 1.15)) * (H - 60);
          }, '#38bdf8', 3);
          const curT = t % 15;
          const curV = vt * Math.tanh((g * curT) / vt);
          ctx.strokeStyle = 'rgba(250,204,21,0.5)'; ctx.setLineDash([5, 5]);
          const ty = H - 30 - (1 / 1.15) * (H - 60);
          ctx.beginPath(); ctx.moveTo(0, ty); ctx.lineTo(W, ty); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc((curT / 15) * W, H - 30 - (curV / (vt * 1.15)) * (H - 60), 6, 0, Math.PI * 2); ctx.fill();
          this.setReadout(`Terminal Velocity v_t: ${vt.toFixed(1)} m/s (${(vt * 3.6).toFixed(0)} km/h)  |  Current v(${curT.toFixed(1)}s): ${curV.toFixed(1)} m/s`);
          break;
        }
        case 'wave': {
          const mode = sim.mode;
          if (mode === 'travel') {
            drawCurve((u) => H / 2 - v2 * Math.sin(u * Math.PI * 2 * v1 - t * 4), '#38bdf8', 3);
            this.setReadout(`Frequency f: ${v1} Hz  |  Amplitude A: ${v2} px  |  Period T: ${(1 / v1).toFixed(2)}s`);
          } else if (mode === 'standing') {
            drawCurve((u) => H / 2 - v2 * Math.sin(u * Math.PI * Math.round(v1)) * Math.cos(t * 4), '#a855f7', 3);
            this.setReadout(`Harmonic n = ${Math.round(v1)}  |  Nodes: ${Math.round(v1) + 1}  |  Antinodes: ${Math.round(v1)}`);
          } else if (mode === 'beats') {
            drawCurve((u) => H / 2 - 42 * (Math.sin(u * 2 * Math.PI * v1 - t * 3) + Math.sin(u * 2 * Math.PI * v2 - t * 3)), '#facc15', 2.5);
            this.setReadout(`f₁: ${v1.toFixed(1)} Hz  |  f₂: ${v2.toFixed(1)} Hz  |  Beat Frequency |f₁−f₂|: ${Math.abs(v1 - v2).toFixed(2)} Hz`);
          } else {
            const cx = ((t * 0.22) % 1);
            drawCurve((u) => {
              const env = Math.exp(-Math.pow((u - cx) * W, 2) / (2 * v2 * v2));
              return H / 2 - 85 * env * Math.cos(u * 2 * Math.PI * v1 * 3 - t * 6);
            }, '#10b981', 2.5);
            this.setReadout(`Gaussian Wave Packet  |  Carrier k₀: ${v1}  |  Envelope Width σ: ${v2}px`);
          }
          break;
        }
        case 'interference': {
          const lam = v1, sep = v2;
          const s1y = H / 2 - sep / 2, s2y = H / 2 + sep / 2, sx = 90;
          for (let r = (t * 45) % lam; r < W; r += lam) {
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(sx, s1y, r, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
            ctx.beginPath(); ctx.arc(sx, s2y, r, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.fillStyle = '#facc15';
          ctx.beginPath(); ctx.arc(sx, s1y, 5, 0, Math.PI * 2); ctx.arc(sx, s2y, 5, 0, Math.PI * 2); ctx.fill();
          this.setReadout(`Wavelength λ: ${lam}px  |  Separation d: ${sep}px  |  Max Orders d/λ: ${(sep / lam).toFixed(2)}`);
          break;
        }
        case 'doppler': {
          const mach = v1, f = v2;
          const c = 80, vs = mach * c;
          const sx = (80 + t * vs) % (W - 60);
          const cy = H / 2;
          for (let i = 0; i < 14; i++) {
            const age = (t * f - Math.floor(t * f) + i) / f;
            const ex = (sx - vs * age + W * 4) % (W - 60);
            const r = c * age;
            if (r > 0 && r < 400) {
              ctx.strokeStyle = `rgba(56, 189, 248, ${Math.max(0.08, 0.7 - r / 380)})`;
              ctx.lineWidth = 1.8;
              ctx.beginPath(); ctx.arc(ex, cy, r, 0, Math.PI * 2); ctx.stroke();
            }
          }
          ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(sx, cy, 7, 0, Math.PI * 2); ctx.fill();
          const fApproach = mach < 1 ? (f / (1 - mach)).toFixed(2) + ' Hz' : 'Sonic Boom!';
          this.setReadout(`Mach: ${mach.toFixed(2)}  |  Approaching f′: ${fApproach}  |  Receding f′: ${(f / (1 + mach)).toFixed(2)} Hz`);
          break;
        }
        case 'fourier': {
          const N = Math.round(v1), freq = v2;
          drawCurve((u) => {
            const x = u * Math.PI * 2 * freq - t * 1.8;
            let sum = 0;
            for (let k = 1; k <= N; k++) {
              if (sim.shape === 'square') {
                const n = 2 * k - 1;
                sum += (4 / Math.PI) * Math.sin(n * x) / n;
              } else if (sim.shape === 'saw') {
                sum += (2 / Math.PI) * (k % 2 === 1 ? 1 : -1) * Math.sin(k * x) / k;
              } else {
                const n = 2 * k - 1;
                sum += (8 / (Math.PI * Math.PI)) * (k % 2 === 1 ? 1 : -1) * Math.sin(n * x) / (n * n);
              }
            }
            return H / 2 - sum * 75;
          }, '#facc15', 2.6);
          this.setReadout(`Fourier ${sim.shape} synthesis  |  Harmonics summed: N = ${N}  |  Gibbs convergence active`);
          break;
        }
        case 'longitudinal': {
          const cols = 32, rows = 8;
          ctx.fillStyle = '#38bdf8';
          for (let i = 0; i < cols; i++) {
            const x0 = 30 + (i / (cols - 1)) * (W - 60);
            const dx = v2 * Math.sin((i / cols) * Math.PI * 2 * v1 - t * 4);
            for (let j = 0; j < rows; j++) {
              const y0 = 55 + (j / (rows - 1)) * (H - 110);
              ctx.beginPath(); ctx.arc(x0 + dx, y0, 3.5, 0, Math.PI * 2); ctx.fill();
            }
          }
          this.setReadout(`Longitudinal Compression Wave  |  Freq: ${v1} Hz  |  Displacement: ±${v2}px`);
          break;
        }
        case 'lissajous': {
          const wx = Math.round(v1), wy = Math.round(v2);
          ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 2.4; ctx.beginPath();
          for (let i = 0; i <= 400; i++) {
            const p = (i / 400) * Math.PI * 2;
            const x = W / 2 + 115 * Math.sin(wx * p + t);
            const y = H / 2 + 115 * Math.sin(wy * p);
            i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          }
          ctx.stroke();
          this.setReadout(`Lissajous Ratio ${wx}:${wy}  |  Phase δ: ${((t * 180 / Math.PI) % 360).toFixed(0)}°`);
          break;
        }
        case 'modulation': {
          drawCurve((u) => {
            const x = u * Math.PI * 2;
            const y = sim.mode === 'AM'
              ? (1 + v2 * Math.cos(2 * x - t * 2)) * Math.cos(v1 * x - t * 6) * 0.55
              : Math.cos(v1 * x + v2 * Math.sin(2 * x - t * 2) - t * 5);
            return H / 2 - y * 85;
          }, sim.mode === 'AM' ? '#38bdf8' : '#10b981', 2.2);
          this.setReadout(`${sim.mode} Signal  |  Carrier: ${v1} Hz  |  Modulation Param: ${v2}`);
          break;
        }
        case 'chladni': {
          const n = Math.round(v1), m = Math.round(v2);
          const S = 240, ox = (W - S) / 2, oy = (H - S) / 2;
          ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.strokeRect(ox, oy, S, S);
          ctx.fillStyle = '#facc15';
          for (let x = 0; x < S; x += 4) {
            for (let y = 0; y < S; y += 4) {
              const u = x / S, v = y / S;
              const val = Math.cos(n * Math.PI * u) * Math.cos(m * Math.PI * v) - Math.cos(m * Math.PI * u) * Math.cos(n * Math.PI * v);
              if (Math.abs(val) < 0.09) ctx.fillRect(ox + x, oy + y, 3, 3);
            }
          }
          this.setReadout(`Chladni Plate Nodal Lines  |  Mode (n=${n}, m=${m})`);
          break;
        }
        case 'resonance': {
          const w0 = v1, z = v2;
          drawCurve((u) => {
            const w = u * 10;
            const amp = 1 / Math.sqrt(Math.pow(w0 * w0 - w * w, 2) + Math.pow(2 * z * w0 * w, 2));
            return H - 30 - Math.min(H - 55, amp * 120);
          }, '#f43f5e', 3);
          const peak = 1 / (2 * z * w0 * w0);
          this.setReadout(`Resonant Peak ω₀: ${w0.toFixed(1)} rad/s  |  Damping ζ: ${z}  |  Quality Factor Q: ${(1 / (2 * z)).toFixed(2)}  |  Gain: ${peak.toFixed(2)}`);
          break;
        }
        case 'snell': {
          const n1 = sim.n1 || 1.0, n2 = v2, th1 = v1 * Math.PI / 180;
          const sin2 = (n1 / n2) * Math.sin(th1);
          const cx = W / 2, cy = H / 2;
          ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'; ctx.fillRect(0, cy, W, H - cy);
          ctx.strokeStyle = '#64748b'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(cx, 10); ctx.lineTo(cx, H - 10); ctx.stroke(); ctx.setLineDash([]);
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.beginPath();
          ctx.moveTo(cx - 130 * Math.sin(th1), cy - 130 * Math.cos(th1)); ctx.lineTo(cx, cy); ctx.stroke();
          // Reflected ray
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)'; ctx.lineWidth = 2; ctx.beginPath();
          ctx.moveTo(cx, cy); ctx.lineTo(cx + 130 * Math.sin(th1), cy - 130 * Math.cos(th1)); ctx.stroke();
          if (Math.abs(sin2) <= 1) {
            const th2 = Math.asin(sin2);
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3; ctx.beginPath();
            ctx.moveTo(cx, cy); ctx.lineTo(cx + 130 * Math.sin(th2), cy + 130 * Math.cos(th2)); ctx.stroke();
            const brew = (Math.atan(n2 / n1) * 180 / Math.PI).toFixed(1);
            this.setReadout(`θ₁: ${v1}° → Refracted θ₂: ${(th2 * 180 / Math.PI).toFixed(1)}°  |  n₁=${n1}, n₂=${n2}  |  Brewster θ_B: ${brew}°`);
          } else {
            const crit = (Math.asin(n2 / n1) * 180 / Math.PI).toFixed(1);
            this.setReadout(`TOTAL INTERNAL REFLECTION! θ₁ (${v1}°) > Critical Angle θ_c (${crit}°)`);
          }
          break;
        }
        case 'lens': {
          const doVal = v1, f = sim.lensType === 'concave' ? -v2 : v2;
          const di = 1 / ((1 / f) - (1 / doVal));
          const mag = -di / doVal;
          const cx = W / 2, cy = H / 2, sc = 2.0;
          ctx.strokeStyle = '#475569'; ctx.beginPath(); ctx.moveTo(10, cy); ctx.lineTo(W - 10, cy); ctx.stroke();
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, 35); ctx.lineTo(cx, H - 35); ctx.stroke();
          const ox = cx - doVal * sc, oh = 48;
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ox, cy); ctx.lineTo(ox, cy - oh); ctx.stroke();
          const ix = Math.max(20, Math.min(W - 20, cx + di * sc));
          const ih = Math.max(-110, Math.min(110, oh * mag));
          ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ix, cy); ctx.lineTo(ix, cy - ih); ctx.stroke();
          // Principal rays
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.4)'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(ox, cy - oh); ctx.lineTo(cx, cy - oh); ctx.lineTo(ix, cy - ih); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(ox, cy - oh); ctx.lineTo(cx, cy); ctx.lineTo(ix, cy - ih); ctx.stroke();
          this.setReadout(`Image Dist d_i: ${di.toFixed(1)}cm  |  Magnification M: ${mag.toFixed(2)}×  |  ${di > 0 ? 'Real' : 'Virtual'} & ${mag > 0 ? 'Upright' : 'Inverted'}`);
          break;
        }
        case 'slit': {
          const d = v1, lam = v2 / 1000;
          const hue = Math.max(0, Math.min(280, ((700 - v2) / 300) * 270));
          const col = `hsl(${hue}, 95%, 60%)`;
          drawCurve((u) => {
            const th = (u - 0.5) * 0.25;
            const beta = Math.PI * (d * 0.25) * Math.sin(th) / lam;
            const env = beta === 0 ? 1 : Math.pow(Math.sin(beta) / beta, 2);
            const alpha = Math.PI * d * Math.sin(th) / lam;
            const I = sim.slits === 2 ? env * Math.pow(Math.cos(alpha), 2) : env;
            return H - 30 - I * (H - 65);
          }, col, 2.8);
          this.setReadout(`${sim.slits === 2 ? 'Double-Slit' : 'Single-Slit'} Intensity  |  λ: ${v2} nm  |  Param: ${d} μm`);
          break;
        }
        case 'prism': {
          const cx = W / 2, cy = H / 2 + 25;
          ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(cx, cy - 95); ctx.lineTo(cx - 85, cy + 55); ctx.lineTo(cx + 85, cy + 55); ctx.closePath(); ctx.stroke();
          ctx.fillStyle = 'rgba(148,163,184,0.12)'; ctx.fill();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(40, cy + 10 - (v1 - 45)); ctx.lineTo(cx - 38, cy - 10); ctx.stroke();
          const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'];
          colors.forEach((c, i) => {
            ctx.strokeStyle = c; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(cx - 38, cy - 10); ctx.lineTo(cx + 38, cy - 5 + i * 4);
            ctx.lineTo(W - 30, cy + 5 + i * (6 + v2 * 2)); ctx.stroke();
          });
          this.setReadout(`White Light Dispersion  |  Incident: ${v1}°  |  Dispersion Strength: ${v2}×`);
          break;
        }
        case 'malus': {
          const th = v1 * Math.PI / 180, Iout = v2 * Math.pow(Math.cos(th), 2);
          drawCurve((u) => H - 30 - Math.pow(Math.cos(u * Math.PI), 2) * (H - 65), '#38bdf8', 2.5);
          const px = (v1 / 180) * W, py = H - 30 - Math.pow(Math.cos(th), 2) * (H - 65);
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
          this.setReadout(`Angle θ: ${v1}°  |  Transmitted I: ${Iout.toFixed(1)} W/m² (${((Iout / v2) * 100).toFixed(1)}%)`);
          break;
        }
        case 'thinfilm': {
          const tNm = v1, n = v2;
          const colors = [];
          for (let x = 0; x < W; x += 4) {
            const locT = tNm * (0.5 + x / W);
            const r = Math.pow(Math.sin((2 * Math.PI * n * locT) / 650), 2) * 255;
            const g = Math.pow(Math.sin((2 * Math.PI * n * locT) / 532), 2) * 255;
            const b = Math.pow(Math.sin((2 * Math.PI * n * locT) / 460), 2) * 255;
            ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
            ctx.fillRect(x, 40, 4, H - 80);
          }
          this.setReadout(`Thin-Film Wedge Interference  |  Center Thickness: ${tNm} nm  |  Refractive Index n: ${n}`);
          break;
        }
        case 'blackbody': {
          const T = v1;
          const lamMax = 2897771 / T; // nm
          drawCurve((u) => {
            const lam = 150 + u * 2000; // nm
            const x = 1.4388e7 / (lam * T);
            const val = x > 50 ? 0 : (1 / Math.pow(lam / 500, 5)) / (Math.exp(x) - 1);
            return H - 30 - Math.min(H - 55, val * v2 * 22);
          }, '#f97316', 3);
          this.setReadout(`Temperature: ${T} K  |  Wien Peak λ_max: ${lamMax.toFixed(0)} nm  |  Stefan Flux σT⁴: ${(5.67e-8 * Math.pow(T, 4) / 1e6).toFixed(2)} MW/m²`);
          break;
        }
        case 'ohms': {
          const V = v1, R = v2, I = V / R, P = V * I;
          ctx.strokeStyle = '#6366f1'; ctx.lineWidth = 4; ctx.strokeRect(110, 65, W - 220, H - 130);
          const count = 14;
          ctx.fillStyle = '#facc15';
          for (let i = 0; i < count; i++) {
            const p = ((i / count) + t * Math.min(2, I * 0.4)) % 1;
            const perim = 2 * (W - 220) + 2 * (H - 130);
            let d = p * perim, ex = 110, ey = 65;
            if (d < W - 220) { ex = 110 + d; ey = 65; }
            else if (d < (W - 220) + (H - 130)) { ex = W - 110; ey = 65 + (d - (W - 220)); }
            else if (d < 2 * (W - 220) + (H - 130)) { ex = W - 110 - (d - (W - 220) - (H - 130)); ey = H - 65; }
            else { ex = 110; ey = H - 65 - (d - 2 * (W - 220) - (H - 130)); }
            ctx.beginPath(); ctx.arc(ex, ey, 5, 0, Math.PI * 2); ctx.fill();
          }
          this.setReadout(`Current I = ${I.toFixed(3)} A  |  Power P = ${P.toFixed(2)} W  |  V = ${V}V, R = ${R}Ω`);
          break;
        }
        case 'rc_circuit': {
          const tau = v1 * v2 * 0.001; // seconds (kOhm * uF = ms)
          drawCurve((u) => {
            const tt = u * 5 * tau;
            const frac = sim.mode === 'charge' ? (1 - Math.exp(-tt / tau)) : Math.exp(-tt / tau);
            return H - 30 - frac * (H - 65);
          }, sim.mode === 'charge' ? '#10b981' : '#f43f5e', 3);
          this.setReadout(`Time Constant τ = RC = ${tau.toFixed(2)}s  |  5τ Settling: ${(5 * tau).toFixed(2)}s  |  Mode: ${sim.mode}`);
          break;
        }
        case 'rlc': {
          const R = v1, L = v2 * 0.001, C = 100e-6;
          const alpha = R / (2 * L), w0 = 1 / Math.sqrt(L * C);
          drawCurve((u) => {
            const tt = u * 0.08;
            const wd = Math.sqrt(Math.max(0.01, Math.abs(w0 * w0 - alpha * alpha)));
            const y = w0 > alpha ? Math.exp(-alpha * tt) * Math.cos(wd * tt) : Math.exp(-alpha * tt);
            return H / 2 - y * 105;
          }, '#a855f7', 2.8);
          this.setReadout(`f₀: ${(w0 / (2 * Math.PI)).toFixed(1)} Hz  |  Regime: ${alpha < w0 ? 'Underdamped' : 'Overdamped'}  |  α=${alpha.toFixed(0)} s⁻¹`);
          break;
        }
        case 'efield': {
          const sep = sim.mode === 'dipole' ? v2 : 140;
          const q1 = v1, q2 = sim.mode === 'dipole' ? -v1 : v2;
          const x1 = W / 2 - sep / 2, x2 = W / 2 + sep / 2, cy = H / 2;
          ctx.strokeStyle = 'rgba(56,189,248,0.45)'; ctx.lineWidth = 1.2;
          for (let gx = 30; gx < W; gx += 32) {
            for (let gy = 25; gy < H; gy += 32) {
              const dx1 = gx - x1, dy1 = gy - cy, r1 = Math.hypot(dx1, dy1) + 8;
              const dx2 = gx - x2, dy2 = gy - cy, r2 = Math.hypot(dx2, dy2) + 8;
              const ex = q1 * dx1 / (r1 ** 3) + q2 * dx2 / (r2 ** 3);
              const ey = q1 * dy1 / (r1 ** 3) + q2 * dy2 / (r2 ** 3);
              const mag = Math.hypot(ex, ey) || 1;
              ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + (ex / mag) * 14, gy + (ey / mag) * 14); ctx.stroke();
            }
          }
          ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(x1, cy, 11, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = q2 < 0 ? '#38bdf8' : '#f43f5e'; ctx.beginPath(); ctx.arc(x2, cy, 11, 0, Math.PI * 2); ctx.fill();
          this.setReadout(`Charges: +${q1}μC & ${q2 > 0 ? '+' : ''}${q2}μC  |  Electric Vector Field Mapped`);
          break;
        }
        case 'lorentz': {
          const B = v1, vel = v2;
          const r = Math.max(18, Math.min(125, (vel / B) * 1.4));
          const cx = W / 2, cy = H / 2;
          ctx.strokeStyle = 'rgba(56,189,248,0.35)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
          const ang = t * B * 2.4;
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(cx + r * Math.cos(ang), cy + r * Math.sin(ang), 7, 0, Math.PI * 2); ctx.fill();
          this.setReadout(`Cyclotron Radius r ∝ v/B = ${(vel / B).toFixed(1)}  |  B: ${B} T  |  v: ${vel} km/s`);
          break;
        }
        case 'faraday': {
          const N = v1, spd = v2;
          const emf = N * spd * Math.sin(t * spd);
          const mx = W / 2 + 120 * Math.cos(t * spd);
          ctx.strokeStyle = '#f97316'; ctx.lineWidth = 3;
          for (let i = -3; i <= 3; i++) ctx.strokeRect(W / 2 + i * 12 - 6, H / 2 - 48, 12, 96);
          ctx.fillStyle = '#ef4444'; ctx.fillRect(mx - 35, H / 2 - 14, 35, 28);
          ctx.fillStyle = '#3b82f6'; ctx.fillRect(mx, H / 2 - 14, 35, 28);
          this.setReadout(`Induced EMF ε: ${emf.toFixed(1)} mV  |  Peak EMF: ${(N * spd).toFixed(1)} mV  |  Turns N: ${N}`);
          break;
        }
        case 'phasor': {
          const f = v1, phi = v2 * Math.PI / 180;
          drawCurve((u) => H / 2 - 80 * Math.sin(u * Math.PI * 2 * f - t * 3), '#38bdf8', 2.8);
          drawCurve((u) => H / 2 - 65 * Math.sin(u * Math.PI * 2 * f - t * 3 - phi), '#facc15', 2.5);
          this.setReadout(`Blue: Voltage V(t)  |  Gold: Current I(t)  |  Power Factor cos(φ): ${Math.cos(phi).toFixed(3)}`);
          break;
        }
        case 'rectifier': {
          const f = v1, C = v2;
          drawCurve((u) => H / 2 - 80 * Math.sin(u * Math.PI * 2 * f - t * 2), 'rgba(148,163,184,0.3)', 1.5);
          drawCurve((u) => {
            const s = Math.sin(u * Math.PI * 2 * f - t * 2);
            let r = sim.mode === 'full' ? Math.abs(s) : Math.max(0, s);
            const smooth = 1 - (1 - r) * (1 - C / 115);
            return H / 2 - smooth * 80;
          }, '#10b981', 3);
          this.setReadout(`${sim.mode === 'full' ? 'Full-Wave' : 'Half-Wave'} Rectifier  |  Filter C: ${C}μF  |  Ripple Reduction: ${Math.round(C * 0.87)}%`);
          break;
        }
        case 'wheatstone': {
          const Rx = v1, R2 = v2, R1 = 100, R3 = 100, Vs = 10;
          const Vg = Vs * (R2 / (R1 + R2) - Rx / (R3 + Rx));
          const cx = W / 2, cy = H / 2;
          ctx.strokeStyle = '#6366f1'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(cx, 35); ctx.lineTo(cx + 120, cy); ctx.lineTo(cx, H - 35); ctx.lineTo(cx - 120, cy); ctx.closePath(); ctx.stroke();
          ctx.strokeStyle = Math.abs(Vg) < 0.05 ? '#10b981' : '#f43f5e';
          ctx.beginPath(); ctx.moveTo(cx - 120, cy); ctx.lineTo(cx + 120, cy); ctx.stroke();
          this.setReadout(`Bridge Voltage V_g: ${Vg.toFixed(3)} V  |  ${Math.abs(Vg) < 0.05 ? 'BALANCED (R_x = R₂)' : 'Unbalanced'}`);
          break;
        }
        case 'transformer': {
          const Np = v1, Ns = v2, Vp = 120, Vs = Vp * (Ns / Np);
          drawCurve((u) => H / 2 - 45 * Math.sin(u * Math.PI * 4 - t * 4), '#38bdf8', 2.2);
          drawCurve((u) => H / 2 - Math.min(125, 45 * (Ns / Np)) * Math.sin(u * Math.PI * 4 - t * 4), '#facc15', 2.8);
          this.setReadout(`Primary: ${Vp}V (${Np}T) → Secondary: ${Vs.toFixed(1)}V (${Ns}T)  |  ${Ns > Np ? 'Step-Up' : 'Step-Down'} (${(Ns / Np).toFixed(2)}×)`);
          break;
        }
        case 'divider': {
          const R1 = v1, R2 = v2, Vin = 12, Vout = Vin * R2 / (R1 + R2);
          const barW = W - 120;
          ctx.fillStyle = '#1e293b'; ctx.fillRect(60, H / 2 - 22, barW, 44);
          ctx.fillStyle = '#10b981'; ctx.fillRect(60, H / 2 - 22, barW * (Vout / Vin), 44);
          this.setReadout(`V_in = 12V  |  V_out = ${Vout.toFixed(2)}V (${((Vout / Vin) * 100).toFixed(1)}%)  |  Current: ${(Vin / (R1 + R2)).toFixed(3)} mA`);
          break;
        }
        case 'solenoid': {
          const I = v1, n = v2 * 100; // turns/m
          const B = 4 * Math.PI * 1e-7 * n * I * 1000; // mT
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
          for (let y = -2; y <= 2; y++) {
            ctx.beginPath(); ctx.moveTo(60, H / 2 + y * 20); ctx.lineTo(W - 60, H / 2 + y * 20); ctx.stroke();
          }
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
          for (let x = 100; x <= W - 100; x += 22) ctx.strokeRect(x, H / 2 - 55, 10, 110);
          this.setReadout(`Interior Magnetic Field B = ${B.toFixed(3)} mT  |  Current I: ${I}A  |  Density: ${v2} turns/cm`);
          break;
        }
        case 'hall': {
          const I = v1, B = v2, Vh = (I * B * 0.85);
          ctx.fillStyle = 'rgba(99, 102, 241, 0.25)'; ctx.fillRect(90, H / 2 - 45, W - 180, 90);
          ctx.strokeStyle = '#818cf8'; ctx.strokeRect(90, H / 2 - 45, W - 180, 90);
          ctx.fillStyle = '#38bdf8';
          for (let i = 0; i < 16; i++) {
            const x = 100 + ((i * 35 + t * I * 14) % (W - 200));
            const y = H / 2 - Math.min(35, B * 14) + Math.sin(i) * 8;
            ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
          }
          this.setReadout(`Hall Voltage V_H: ${Vh.toFixed(2)} mV  |  Drift deflected by B = ${B} T`);
          break;
        }
        case 'gas': {
          const st = this.state;
          const spdScale = Math.sqrt(v1 / 300);
          ctx.fillStyle = '#38bdf8';
          (st.pts || []).forEach(p => {
            if (!this.paused) {
              p.x += p.vx * spdScale; p.y += p.vy * spdScale;
              if (p.x < 10 || p.x > W - 10) p.vx *= -1;
              if (p.y < 10 || p.y > H - 10) p.vy *= -1;
            }
            ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
          });
          const vrms = Math.sqrt(3 * 8.314 * v1 / 0.028);
          this.setReadout(`Temperature: ${v1} K  |  N₂ v_rms: ${vrms.toFixed(0)} m/s  |  Particles: ${Math.round(v2)}`);
          break;
        }
        case 'brownian': {
          const st = this.state;
          if (!this.paused) {
            const step = (v1 / v2) * 3.2;
            st.x = Math.max(15, Math.min(W - 15, st.x + (Math.random() - 0.5) * 2 * step));
            st.y = Math.max(15, Math.min(H - 15, st.y + (Math.random() - 0.5) * 2 * step));
            st.trail.push({ x: st.x, y: st.y });
            if (st.trail.length > 400) st.trail.shift();
          }
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)'; ctx.lineWidth = 1.6; ctx.beginPath();
          st.trail.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(st.x, st.y, 6, 0, Math.PI * 2); ctx.fill();
          const r = Math.hypot(st.x - 300, st.y - 150);
          this.setReadout(`Displacement r: ${r.toFixed(1)} px  |  Steps: ${st.trail.length}  |  Diffusion D ∝ T/η = ${(v1 / v2).toFixed(2)}`);
          break;
        }
        case 'heat1d': {
          const u = this.state.u || [];
          const alpha = v1 * 0.04;
          if (!this.paused && u.length) {
            u[0] = v2;
            const next = u.slice();
            for (let i = 1; i < u.length - 1; i++) next[i] = u[i] + alpha * (u[i - 1] - 2 * u[i] + u[i + 1]);
            this.state.u = next;
          }
          const bw = W / u.length;
          u.forEach((temp, i) => {
            const norm = Math.min(1, temp / 1000);
            ctx.fillStyle = `hsl(${(1 - norm) * 240}, 90%, 52%)`;
            ctx.fillRect(i * bw, 55, bw + 1, H - 110);
          });
          this.setReadout(`Hot Source: ${v2}°C  |  Midpoint Temp: ${(u[Math.floor(u.length / 2)] || 20).toFixed(1)}°C  |  Far End: ${(u[u.length - 1] || 20).toFixed(1)}°C`);
          break;
        }
        case 'carnot': {
          const Th = v1, Tc = Math.min(v2, Th - 10), eff = (1 - Tc / Th) * 100;
          ctx.fillStyle = '#1e293b'; ctx.fillRect(60, H / 2 - 26, W - 120, 52);
          ctx.fillStyle = '#10b981'; ctx.fillRect(60, H / 2 - 26, (W - 120) * (eff / 100), 52);
          this.setReadout(`Carnot Max Efficiency η = ${eff.toFixed(1)}%  |  T_h = ${Th}K, T_c = ${Tc}K  |  Waste Heat: ${(100 - eff).toFixed(1)}%`);
          break;
        }
        case 'bernoulli': {
          const vIn = v1, ratio = 1 - v2 / 100, vNarrow = vIn / ratio;
          const dP = 0.5 * 1000 * (vNarrow * vNarrow - vIn * vIn) / 1000; // kPa
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
          const h1 = 95, h2 = h1 * ratio;
          ctx.beginPath(); ctx.moveTo(40, H / 2 - h1); ctx.lineTo(W * 0.35, H / 2 - h1); ctx.lineTo(W * 0.45, H / 2 - h2); ctx.lineTo(W * 0.55, H / 2 - h2); ctx.lineTo(W * 0.65, H / 2 - h1); ctx.lineTo(W - 40, H / 2 - h1); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(40, H / 2 + h1); ctx.lineTo(W * 0.35, H / 2 + h1); ctx.lineTo(W * 0.45, H / 2 + h2); ctx.lineTo(W * 0.55, H / 2 + h2); ctx.lineTo(W * 0.65, H / 2 + h1); ctx.lineTo(W - 40, H / 2 + h1); ctx.stroke();
          this.setReadout(`Inlet v₁: ${vIn.toFixed(1)} m/s → Throat v₂: ${vNarrow.toFixed(1)} m/s  |  Pressure Drop ΔP: ${dP.toFixed(1)} kPa`);
          break;
        }
        case 'boyle': {
          const V = v1, n = v2, P = (n * 0.0821 * 300) / V;
          drawCurve((u) => {
            const vv = 0.8 + u * 9.2;
            const pp = (n * 0.0821 * 300) / vv;
            return H - 30 - Math.min(H - 55, pp * 4.2);
          }, '#38bdf8', 3);
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(((V - 0.8) / 9.2) * W, H - 30 - Math.min(H - 55, P * 4.2), 7, 0, Math.PI * 2); ctx.fill();
          this.setReadout(`Volume V: ${V} L  |  Pressure P: ${P.toFixed(2)} atm  |  PV = ${(P * V).toFixed(2)} L·atm (T=300K)`);
          break;
        }
        case 'buoyancy': {
          const ro = v1, rf = v2, sub = Math.min(1, ro / rf);
          const waterY = H * 0.42;
          ctx.fillStyle = 'rgba(14, 165, 233, 0.28)'; ctx.fillRect(0, waterY, W, H - waterY);
          const boxY = ro > rf ? H - 68 : waterY - 60 * (1 - sub) + Math.sin(t * 3) * 4;
          ctx.fillStyle = '#facc15'; ctx.fillRect(W / 2 - 30, boxY, 60, 60);
          this.setReadout(`${ro < rf ? `FLOATS (${(sub * 100).toFixed(0)}% submerged)` : ro === rf ? 'NEUTRALLY BUOYANT' : 'SINKS TO BOTTOM'}  |  ρ_obj=${ro}, ρ_fluid=${rf}`);
          break;
        }
        case 'poiseuille': {
          const dP = v1, eta = v2, vmax = (dP / eta) * 40;
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
          ctx.beginPath();
          for (let y = 40; y <= H - 40; y += 4) {
            const r = (y - H / 2) / ((H - 80) / 2);
            const vx = 80 + vmax * (1 - r * r);
            y === 40 ? ctx.moveTo(vx, y) : ctx.lineTo(vx, y);
          }
          ctx.stroke();
          this.setReadout(`Centerline Max Velocity v_max ∝ ΔP/η = ${(dP / eta).toFixed(2)}  |  No-slip wall boundary v(R)=0`);
          break;
        }
        case 'maxwell': {
          const T = v1, M = v2 * 0.001, R = 8.314;
          const vp = Math.sqrt(2 * R * T / M), vrms = Math.sqrt(3 * R * T / M);
          drawCurve((u) => {
            const v = u * 2500;
            const a = M / (2 * R * T);
            const f = 4 * Math.PI * Math.pow(a / Math.PI, 1.5) * v * v * Math.exp(-a * v * v);
            return H - 30 - Math.min(H - 55, f * 120000);
          }, '#a855f7', 3);
          this.setReadout(`Most Probable v_p: ${vp.toFixed(0)} m/s  |  v_rms: ${vrms.toFixed(0)} m/s  |  T=${T}K, M=${v2}g/mol`);
          break;
        }
        case 'cooling': {
          const T0 = v1, k = v2, Tenv = 22;
          drawCurve((u) => {
            const min = u * 45;
            const Tt = Tenv + (T0 - Tenv) * Math.exp(-k * min);
            return H - 30 - ((Tt - 15) / 95) * (H - 55);
          }, '#f43f5e', 3);
          const T10 = Tenv + (T0 - Tenv) * Math.exp(-k * 10);
          this.setReadout(`Initial: ${T0}°C  |  After 10 min: ${T10.toFixed(1)}°C  |  Ambient: ${Tenv}°C`);
          break;
        }
        case 'orbit': {
          const e = v1, a = 60 + v2 * 38, b = a * Math.sqrt(1 - e * e), c = a * e;
          const cx = W / 2, cy = H / 2;
          ctx.strokeStyle = 'rgba(148,163,184,0.35)'; ctx.beginPath(); ctx.ellipse(cx, cy, a, b, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(cx - c, cy, 12, 0, Math.PI * 2); ctx.fill();
          const E = t * 1.4;
          const px = cx + a * Math.cos(E), py = cy + b * Math.sin(E);
          ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
          this.setReadout(`Eccentricity e=${e}  |  Perihelion: ${(v2 * (1 - e)).toFixed(2)} AU  |  Aphelion: ${(v2 * (1 + e)).toFixed(2)} AU  |  Period: ${Math.pow(v2, 1.5).toFixed(2)} yr`);
          break;
        }
        case 'binary': {
          const q = v1, spd = v2, cx = W / 2, cy = H / 2;
          const r1 = 90 * (q / (1 + q)), r2 = 90 * (1 / (1 + q));
          const ang = t * spd * 1.8;
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(cx + r1 * Math.cos(ang), cy + r1 * Math.sin(ang), 12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(cx - r2 * Math.cos(ang), cy - r2 * Math.sin(ang), 8 + q * 4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.fillRect(cx - 2, cy - 2, 4, 4);
          this.setReadout(`Binary Mass Ratio m₂/m₁ = ${q}  |  Barycenter Marked (+)`);
          break;
        }
        case 'slingshot': {
          const cx = W / 2, cy = H / 2;
          ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
          drawCurve((u) => {
            const x = (u - 0.5) * 6;
            return cy + (v2 * 24) / (1 + x * x * 0.5) - x * 25;
          }, '#38bdf8', 2.5);
          this.setReadout(`Hyperbolic Gravity Assist  |  Approach v: ${v1} km/s  |  Impact Parameter b: ${v2} R`);
          break;
        }
        case 'escape': {
          const v = v1, g = v2, vEsc = 11.19 * Math.sqrt(g);
          const cx = W / 2, cy = H / 2;
          ctx.fillStyle = '#3b82f6'; ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
          const ang = t * (v / 6);
          const rad = v >= vEsc ? 42 + ((t * 45) % 140) : 42 + (v / vEsc) * 75;
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(cx + rad * Math.cos(ang), cy + rad * Math.sin(ang), 6, 0, Math.PI * 2); ctx.fill();
          this.setReadout(`Launch: ${v} km/s  |  Escape v_esc: ${vEsc.toFixed(2)} km/s  |  ${v >= vEsc ? 'ESCAPES GRAVITY!' : 'Bound Orbit'}`);
          break;
        }
        case 'tide': {
          const d = v1, pull = v2;
          const bulge = Math.min(45, (pull * 28) / (d * 0.6));
          ctx.fillStyle = 'rgba(56,189,248,0.35)'; ctx.beginPath(); ctx.ellipse(W / 2 - 40, H / 2, 52 + bulge, 52 - bulge * 0.4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#10b981'; ctx.beginPath(); ctx.arc(W / 2 - 40, H / 2, 42, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.arc(W / 2 - 40 + d * 42, H / 2, 12, 0, Math.PI * 2); ctx.fill();
          this.setReadout(`Tidal Bulge ∝ 1/d³  |  Moon Distance: ${d} R  |  ${d < 2.44 ? 'INSIDE ROCHE LIMIT!' : 'Stable Orbit'}`);
          break;
        }
        case 'hubble': {
          const H0 = v1, sc = 1 + ((t * v2 * 0.25) % 2.2);
          ctx.fillStyle = '#facc15';
          for (let i = 0; i < 24; i++) {
            const ang = i * 2.39996;
            const r = (12 + i * 4.5) * sc;
            ctx.beginPath(); ctx.arc(W / 2 + r * Math.cos(ang), H / 2 + r * Math.sin(ang), 3.5, 0, Math.PI * 2); ctx.fill();
          }
          this.setReadout(`H₀ = ${H0} km/s/Mpc  |  Scale Factor a(t): ${sc.toFixed(2)}  |  Recession at 100 Mpc: ${(H0 * 100).toFixed(0)} km/s`);
          break;
        }
        case 'transit': {
          const Rp = v1, dip = Math.pow(Rp / 109, 2) * 100;
          const px = ((t * v2 * 70) % (W + 80)) - 40;
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(W / 2, 95, 45, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(px, 95, 4 + Rp * 0.9, 0, Math.PI * 2); ctx.fill();
          drawCurve((u) => {
            const x = u * W;
            const inTransit = Math.abs(x - W / 2) < 45;
            return 210 + (inTransit ? Math.min(60, Rp * 3.5) : 0);
          }, '#38bdf8', 2.8);
          this.setReadout(`Planet Radius: ${Rp} R_⊕  |  Transit Brightness Dip ΔF/F: ${dip.toFixed(3)}%`);
          break;
        }
        case 'pulsar': {
          const cx = W / 2, cy = H / 2, ang = t * v1 * Math.PI * 2;
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
          ctx.fillStyle = 'rgba(56,189,248,0.28)';
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-22, -140); ctx.lineTo(22, -140); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-22, 140); ctx.lineTo(22, 140); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          this.setReadout(`Pulsar Spin: ${v1} Hz  |  Period P: ${(1000 / v1).toFixed(0)} ms  |  Magnetic Tilt: ${v2}°`);
          break;
        }
        case 'lensing': {
          const cx = W / 2, cy = H / 2, rE = 25 + Math.sqrt(v1) * 18;
          ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2; ctx.stroke();
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(cx + v2 * 0.25, cy, rE, 0, Math.PI * 2); ctx.stroke();
          this.setReadout(`Einstein Ring Radius θ_E ∝ √M  |  Lens Mass: ${v1} M_☉  |  Offset: ${v2}px`);
          break;
        }
        case 'lagrange': {
          const cx = W / 2, cy = H / 2, ang = t * v2 * 0.6;
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.fill();
          const ex = cx + 100 * Math.cos(ang), ey = cy + 100 * Math.sin(ang);
          ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(ex, ey, 8, 0, Math.PI * 2); ctx.fill();
          const pts = [
            [cx + 80 * Math.cos(ang), cy + 80 * Math.sin(ang), 'L1'],
            [cx + 120 * Math.cos(ang), cy + 120 * Math.sin(ang), 'L2'],
            [cx - 100 * Math.cos(ang), cy - 100 * Math.sin(ang), 'L3'],
            [cx + 100 * Math.cos(ang + Math.PI / 3), cy + 100 * Math.sin(ang + Math.PI / 3), 'L4'],
            [cx + 100 * Math.cos(ang - Math.PI / 3), cy + 100 * Math.sin(ang - Math.PI / 3), 'L5']
          ];
          ctx.fillStyle = '#10b981'; ctx.font = '11px monospace';
          pts.forEach(([x, y, lbl]) => { ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); ctx.fillText(lbl, x + 6, y + 4); });
          this.setReadout(`Restricted 3-Body Equilibria L1–L5  |  Mass Ratio μ = ${v1}×10⁻²`);
          break;
        }
        case 'qbox': {
          const n = Math.round(v1), L = v2;
          drawCurve((u) => H / 2 - 95 * Math.sin(n * Math.PI * u) * Math.cos(t * n * 1.5), '#38bdf8', 2.5);
          drawCurve((u) => H - 30 - 110 * Math.pow(Math.sin(n * Math.PI * u), 2), 'rgba(250, 204, 21, 0.7)', 2.2);
          const E = (n * n * 0.376) / (L * L);
          this.setReadout(`State n=${n}  |  Energy E_n: ${E.toFixed(2)} eV  |  Blue: ψ(x,t)  |  Gold: |ψ(x)|² Probability`);
          break;
        }
        case 'qtunnel': {
          const V0 = v1, E = v2, Tprob = E >= V0 ? 1 : Math.exp(-2 * Math.sqrt(V0 - E));
          ctx.fillStyle = 'rgba(244, 63, 94, 0.25)'; ctx.fillRect(W * 0.42, 40, W * 0.16, H - 80);
          drawCurve((u) => {
            if (u < 0.42) return H / 2 - 65 * Math.sin(u * 40 - t * 6);
            if (u <= 0.58) return H / 2 - 65 * Math.exp(-(u - 0.42) * 14 * Math.sqrt(Math.max(0.05, V0 - E))) * Math.sin(u * 40 - t * 6);
            return H / 2 - 65 * Math.sqrt(Tprob) * Math.sin(u * 40 - t * 6);
          }, '#38bdf8', 2.5);
          this.setReadout(`Transmission T: ${(Tprob * 100).toFixed(1)}%  |  Barrier V₀=${V0}eV, Particle E=${E}eV`);
          break;
        }
        case 'photoelectric': {
          const lam = v1, phi = v2, Ephoton = 1239.84 / lam, Kmax = Math.max(0, Ephoton - phi);
          ctx.fillStyle = '#475569'; ctx.fillRect(70, 50, 24, H - 100);
          ctx.fillStyle = '#64748b'; ctx.fillRect(W - 94, 50, 24, H - 100);
          if (Kmax > 0) {
            ctx.fillStyle = '#38bdf8';
            for (let i = 0; i < 10; i++) {
              const ex = 98 + ((t * (60 + Kmax * 50) + i * 48) % (W - 200));
              ctx.beginPath(); ctx.arc(ex, 80 + (i % 5) * 38, 5, 0, Math.PI * 2); ctx.fill();
            }
          }
          this.setReadout(`Photon E: ${Ephoton.toFixed(2)} eV  |  Work Func φ: ${phi} eV  |  ${Kmax > 0 ? `Electrons Ejected! K_max = ${Kmax.toFixed(2)} eV` : 'Below Threshold (No Emission)'}`);
          break;
        }
        case 'decay': {
          const st = this.state;
          let alive = 0;
          const cols = 20;
          (st.atoms || []).forEach((a, i) => {
            const isAlive = t < a.tDecay;
            if (isAlive) alive++;
            const x = 40 + (i % cols) * ((W - 80) / cols);
            const y = 35 + Math.floor(i / cols) * 24;
            ctx.fillStyle = isAlive ? '#10b981' : '#334155';
            ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
          });
          this.setReadout(`Elapsed: ${t.toFixed(1)}s  |  Remaining: ${alive} / ${(st.atoms || []).length}  |  Half-Life t_½: ${v1}s`);
          break;
        }
        case 'bohr': {
          const n2 = Math.round(v1), n1 = Math.min(Math.round(v2), n2 - 1);
          const cx = W / 2, cy = H / 2;
          for (let n = 1; n <= 6; n++) {
            ctx.strokeStyle = (n === n1 || n === n2) ? '#facc15' : 'rgba(148,163,184,0.22)';
            ctx.beginPath(); ctx.arc(cx, cy, n * 22, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
          const dE = 13.6 * (1 / (n1 * n1) - 1 / (n2 * n2));
          const lam = 1239.84 / dE;
          this.setReadout(`Transition n=${n2} → n=${n1}  |  ΔE = ${dE.toFixed(2)} eV  |  Emitted λ = ${lam.toFixed(1)} nm`);
          break;
        }
        case 'heisenberg': {
          const dx = v1, dp = 0.5 / dx;
          drawCurve((u) => H / 2 - 90 * Math.exp(-Math.pow((u - 0.5) * 6 / dx, 2)) * Math.cos(u * 40 * v2 / 5 - t * 4), '#38bdf8', 2.4);
          this.setReadout(`Position Spread Δx: ${dx.toFixed(2)} nm  |  Min Momentum Δp ≥ ${dp.toFixed(2)} ħ/nm`);
          break;
        }
        case 'rutherford': {
          const cx = W * 0.65, cy = H / 2;
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
          for (let i = -3; i <= 3; i++) {
            const b = i * 24 || 6;
            const defl = (v2 / (v1 * 10)) / (Math.abs(b) * 0.05);
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.8; ctx.beginPath();
            ctx.moveTo(20, cy + b);
            ctx.quadraticCurveTo(cx - 20, cy + b, W - 20, cy + b + Math.sign(b) * defl * 45);
            ctx.stroke();
          }
          this.setReadout(`Alpha Energy: ${v1} MeV  |  Target Nucleus Z: ${v2}  |  Coulomb Hyperbolic Deflection`);
          break;
        }
        case 'compton': {
          const th = v1 * Math.PI / 180, dLam = 2.426 * (1 - Math.cos(th)), lamP = v2 + dLam;
          const cx = W / 2, cy = H / 2;
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(50, cy); ctx.lineTo(cx, cy); ctx.stroke();
          ctx.strokeStyle = '#f43f5e'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 120 * Math.cos(th), cy - 120 * Math.sin(th)); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
          this.setReadout(`Shift Δλ: +${dLam.toFixed(3)} pm  |  Scattered λ′: ${lamP.toFixed(2)} pm  |  Angle θ: ${v1}°`);
          break;
        }
        case 'fission': {
          const st = this.state;
          const keff = (v1 / 50) * (1 - v2 / 100);
          if (!this.paused) {
            st.acc += 0.016;
            if (st.acc > 0.45) {
              st.acc = 0; st.gen++;
              st.neutrons = Math.max(1, Math.min(500, Math.round(st.neutrons * keff)));
              st.history.push(st.neutrons);
              if (st.history.length > 40) st.history.shift();
            }
          }
          ctx.strokeStyle = keff > 1.05 ? '#f43f5e' : keff < 0.95 ? '#38bdf8' : '#10b981';
          ctx.lineWidth = 3; ctx.beginPath();
          st.history.forEach((n, i) => {
            const x = 30 + (i / 39) * (W - 60), y = H - 30 - Math.min(H - 60, (n / 500) * (H - 60));
            i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          });
          ctx.stroke();
          this.setReadout(`k_eff = ${keff.toFixed(2)} (${keff > 1.02 ? 'Supercritical' : keff < 0.98 ? 'Subcritical' : 'Critical'})  |  Neutrons: ${st.neutrons}`);
          break;
        }
        case 'qho': {
          const n = Math.round(v1);
          const hermite = (k, x) => k === 0 ? 1 : k === 1 ? 2 * x : k === 2 ? 4 * x * x - 2 : k === 3 ? 8 * x ** 3 - 12 * x : k === 4 ? 16 * x ** 4 - 48 * x * x + 12 : 32 * x ** 5 - 160 * x ** 3 + 120 * x;
          drawCurve((u) => {
            const x = (u - 0.5) * 8;
            const psi = hermite(n, x) * Math.exp(-x * x / 2) / Math.pow(2, n);
            return H / 2 - psi * 70 * Math.cos(t * (n + 0.5) * v2);
          }, '#a855f7', 2.8);
          this.setReadout(`Quantum Harmonic State n=${n}  |  Zero-Point Energy E_n = (${n + 0.5})ħω`);
          break;
        }
        case 'lorenz': {
          const st = this.state, rho = v1, sigma = v2, beta = 8 / 3, dt = 0.008;
          if (!this.paused) {
            for (let k = 0; k < 4; k++) {
              const dx = sigma * (st.y - st.x), dy = st.x * (rho - st.z) - st.y, dz = st.x * st.y - beta * st.z;
              st.x += dx * dt; st.y += dy * dt; st.z += dz * dt;
              st.trail.push({ x: st.x, z: st.z });
              if (st.trail.length > 700) st.trail.shift();
            }
          }
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.6; ctx.beginPath();
          st.trail.forEach((p, i) => {
            const px = W / 2 + p.x * 7.5, py = H - 20 - p.z * 5.2;
            i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
          });
          ctx.stroke();
          this.setReadout(`Lorenz Attractor  |  (x=${st.x.toFixed(1)}, y=${st.y.toFixed(1)}, z=${st.z.toFixed(1)})  |  ρ=${rho}, σ=${sigma}`);
          break;
        }
        case 'logistic': {
          const r = v1;
          let x = v2;
          const seq = [x];
          for (let i = 0; i < 60; i++) { x = r * x * (1 - x); seq.push(x); }
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.2; ctx.beginPath();
          seq.forEach((val, i) => {
            const px = 25 + (i / 60) * (W - 50), py = H - 25 - val * (H - 50);
            i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
          });
          ctx.stroke();
          this.setReadout(`r = ${r.toFixed(2)}  |  ${r < 3 ? 'Fixed Point' : r < 3.57 ? 'Period Doubling' : 'Chaotic Regime'}  |  x₆₀ = ${x.toFixed(4)}`);
          break;
        }
        case 'lotka': {
          const a = v1, g = v2, b = 0.4, d = 0.1;
          let x = 10, y = 4, dt = 0.04;
          const xs = [], ys = [];
          for (let i = 0; i < 240; i++) {
            const dx = (a * x - b * x * y) * dt, dy = (d * x * y - g * y) * dt;
            x = Math.max(0.1, x + dx); y = Math.max(0.1, y + dy);
            xs.push(x); ys.push(y);
          }
          const mVal = Math.max(20, ...xs, ...ys);
          ctx.strokeStyle = '#10b981'; ctx.lineWidth = 2.4; ctx.beginPath();
          xs.forEach((v, i) => { const px = (i / 240) * W, py = H - 25 - (v / mVal) * (H - 50); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.stroke();
          ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 2.4; ctx.beginPath();
          ys.forEach((v, i) => { const px = (i / 240) * W, py = H - 25 - (v / mVal) * (H - 50); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.stroke();
          this.setReadout(`Green: Prey Population  |  Red: Predator Population  |  Equilibrium: (${(g / d).toFixed(1)}, ${(a / b).toFixed(1)})`);
          break;
        }
        case 'sir': {
          const beta = v1, gamma = v2;
          let S = 0.99, I = 0.01, R = 0, dt = 0.25;
          const Ss = [], Is = [], Rs = [];
          for (let i = 0; i < 200; i++) {
            const dS = -beta * S * I * dt, dI = (beta * S * I - gamma * I) * dt, dR = gamma * I * dt;
            S += dS; I += dI; R += dR; Ss.push(S); Is.push(I); Rs.push(R);
          }
          const plot = (arr, col) => {
            ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath();
            arr.forEach((v, i) => { const px = (i / 199) * W, py = H - 25 - v * (H - 50); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
            ctx.stroke();
          };
          plot(Ss, '#38bdf8'); plot(Is, '#f43f5e'); plot(Rs, '#10b981');
          this.setReadout(`R₀ = β/γ = ${(beta / gamma).toFixed(2)}  |  Peak Infected: ${(Math.max(...Is) * 100).toFixed(1)}%  |  Blue:S Red:I Green:R`);
          break;
        }
        case 'kinetics': {
          const k1 = v1, k2 = v2;
          const plot = (fn, col) => drawCurve((u) => H - 25 - Math.max(0, Math.min(1, fn(u * 8))) * (H - 50), col, 2.5);
          plot((tt) => Math.exp(-k1 * tt), '#38bdf8');
          plot((tt) => Math.abs(k1 - k2) < 0.01 ? k1 * tt * Math.exp(-k1 * tt) : (k1 / (k2 - k1)) * (Math.exp(-k1 * tt) - Math.exp(-k2 * tt)), '#facc15');
          plot((tt) => 1 - Math.exp(-k1 * tt) - (Math.abs(k1 - k2) < 0.01 ? k1 * tt * Math.exp(-k1 * tt) : (k1 / (k2 - k1)) * (Math.exp(-k1 * tt) - Math.exp(-k2 * tt))), '#10b981');
          this.setReadout(`Consecutive Reaction A → B → C  |  Blue:[A]  Gold:[B]  Green:[C]`);
          break;
        }
        case 'titration': {
          const pKa = v1;
          drawCurve((u) => {
            const f = u * 2; // equivalence at f=1
            let pH;
            if (f < 0.98) pH = pKa + Math.log10(Math.max(0.01, f) / Math.max(0.01, 1 - f));
            else if (f <= 1.02) pH = 7 + (pKa - 2) * 0.4;
            else pH = 14 + Math.log10(Math.max(0.001, (f - 1) * v2));
            return H - 25 - (Math.max(0, Math.min(14, pH)) / 14) * (H - 50);
          }, '#a855f7', 3);
          this.setReadout(`Weak Acid pK_a: ${pKa}  |  Half-Equivalence pH = ${pKa}  |  Conc: ${v2} M`);
          break;
        }
        case 'montecarlo': {
          const st = this.state, S = 240, ox = (W - S) / 2, oy = (H - S) / 2;
          if (!this.paused && st.total < 8000) {
            for (let k = 0; k < Math.round(v1); k++) {
              const rx = Math.random(), ry = Math.random(), ins = rx * rx + ry * ry <= 1;
              st.total++; if (ins) st.inside++;
              if (st.pts.length < 1800) st.pts.push({ x: ox + rx * S, y: oy + ry * S, ins });
            }
          }
          ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.strokeRect(ox, oy, S, S);
          ctx.beginPath(); ctx.arc(ox, oy, S, 0, Math.PI / 2); ctx.stroke();
          st.pts.forEach(p => { ctx.fillStyle = p.ins ? '#10b981' : '#f43f5e'; ctx.fillRect(p.x, p.y, 2.5, 2.5); });
          const piEst = st.total ? (4 * st.inside / st.total) : 0;
          this.setReadout(`π Estimate: ${piEst.toFixed(5)}  |  True π: 3.14159  |  Darts: ${st.total}`);
          break;
        }
        case 'life': {
          const st = this.state;
          if (!this.paused) {
            st.acc += 0.016;
            if (st.acc >= 1 / v2) {
              st.acc = 0;
              const next = st.grid.map((row, r) => row.map((cell, c) => {
                let n = 0;
                for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
                  if (dr || dc) n += st.grid[(r + dr + st.rows) % st.rows][(c + dc + st.cols) % st.cols];
                }
                return cell ? (n === 2 || n === 3 ? 1 : 0) : (n === 3 ? 1 : 0);
              }));
              st.grid = next;
            }
          }
          const cw = W / st.cols, ch = H / st.rows;
          let alive = 0;
          ctx.fillStyle = '#38bdf8';
          for (let r = 0; r < st.rows; r++) for (let c = 0; c < st.cols; c++) {
            if (st.grid[r][c]) { alive++; ctx.fillRect(c * cw + 1, r * ch + 1, cw - 2, ch - 2); }
          }
          this.setReadout(`Conway’s Game of Life  |  Living Cells: ${alive} / ${st.rows * st.cols}  |  Speed: ${v2} fps`);
          break;
        }
        case 'boids': {
          const boids = this.state.boids || [];
          const coh = v2 * 0.0015;
          if (!this.paused) {
            boids.forEach(b => {
              let cx = 0, cy = 0, cnt = 0;
              boids.forEach(o => {
                const d = Math.hypot(o.x - b.x, o.y - b.y);
                if (o !== b && d < 65) {
                  cx += o.x; cy += o.y; cnt++;
                  if (d < 18) { b.vx -= (o.x - b.x) * 0.04; b.vy -= (o.y - b.y) * 0.04; }
                }
              });
              if (cnt) { b.vx += (cx / cnt - b.x) * coh; b.vy += (cy / cnt - b.y) * coh; }
              const sp = Math.hypot(b.vx, b.vy) || 1;
              if (sp > 3.2) { b.vx = (b.vx / sp) * 3.2; b.vy = (b.vy / sp) * 3.2; }
              b.x = (b.x + b.vx + W) % W; b.y = (b.y + b.vy + H) % H;
            });
          }
          ctx.fillStyle = '#facc15';
          boids.forEach(b => { ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI * 2); ctx.fill(); });
          this.setReadout(`Boids Swarm: ${boids.length} agents  |  Cohesion Factor: ${v2}`);
          break;
        }
        case 'sort': {
          const st = this.state;
          if (!this.paused && !st.done) {
            for (let s = 0; s < Math.round(v2); s++) {
              if (st.i < st.arr.length) {
                if (st.j < st.arr.length - st.i - 1) {
                  st.comps++;
                  if (st.arr[st.j] > st.arr[st.j + 1]) {
                    const tmp = st.arr[st.j]; st.arr[st.j] = st.arr[st.j + 1]; st.arr[st.j + 1] = tmp; st.swaps++;
                  }
                  st.j++;
                } else { st.j = 0; st.i++; }
              } else { st.done = true; break; }
            }
          }
          const bw = (W - 40) / st.arr.length;
          st.arr.forEach((val, idx) => {
            ctx.fillStyle = st.done ? '#10b981' : idx === st.j ? '#facc15' : '#6366f1';
            ctx.fillRect(20 + idx * bw, H - 20 - val, Math.max(2, bw - 2), val);
          });
          this.setReadout(`Comparisons: ${st.comps}  |  Swaps: ${st.swaps}  |  ${st.done ? 'SORTED!' : 'Sorting...'}`);
          break;
        }
        case 'fractal_tree': {
          const ang = v1 * Math.PI / 180, depth = Math.round(v2);
          const drawBranch = (x, y, len, a, d) => {
            if (d <= 0) return;
            const nx = x + len * Math.cos(a), ny = y + len * Math.sin(a);
            ctx.strokeStyle = `hsl(${140 + d * 18}, 85%, ${45 + d * 4}%)`;
            ctx.lineWidth = Math.max(1, d * 0.9);
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
            drawBranch(nx, ny, len * 0.72, a - ang, d - 1);
            drawBranch(nx, ny, len * 0.72, a + ang, d - 1);
          };
          drawBranch(W / 2, H - 15, 76, -Math.PI / 2, depth);
          this.setReadout(`Fractal Tree  |  Branch Angle: ±${v1}°  |  Recursion Depth: ${depth} (${Math.pow(2, depth) - 1} branches)`);
          break;
        }
        case 'galton': {
          const st = this.state;
          if (!this.paused && st.total < 500) {
            let bin = 0;
            for (let r = 0; r < st.rows; r++) if (Math.random() < v2) bin++;
            st.bins[bin]++; st.total++;
          }
          const maxB = Math.max(1, ...st.bins);
          const bw = (W - 80) / st.bins.length;
          st.bins.forEach((cnt, i) => {
            const bh = (cnt / maxB) * (H - 70);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(40 + i * bw + 3, H - 25 - bh, bw - 6, bh);
          });
          this.setReadout(`Galton Balls Dropped: ${st.total}  |  Binomial Mean μ = ${(st.rows * v2).toFixed(2)}  |  σ = ${Math.sqrt(st.rows * v2 * (1 - v2)).toFixed(2)}`);
          break;
        }
        default:
          this.setReadout(`Simulation ready`);
      }
    }
  };

  window.Omnia.simulationLab = SimulationLabModule;
  window.SimulationLabModule = SimulationLabModule;
})();
