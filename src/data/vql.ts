export interface PlannedSubpackage {
  name: string;
  target: string;
  status: 'v0.3.0';
  summary: string;
}

export interface MemoryBudgetRow {
  simulator: string;
  formula: string;
  guard: string;
  sampleCap: string;
}

export interface VqlBenchmarkRow {
  benchmark: string;
  size: string;
  vqlMs: string;
  baseline: string;
  notes: string;
}

export interface AcknowledgementItem {
  name: string;
  url: string;
  license: string;
  role: string;
  note: string;
}

export const VQL_SUBPACKAGES: PlannedSubpackage[] = [
  {
    name: 'vql.core',
    target: 'Circuits, OpenQASM 3.0 Control Flow, DAG Transpiler & KAK Synthesis',
    status: 'v0.3.0',
    summary:
      'Qubit registers, DAG transpiler, standard & parameterized gates (X/Y/Z/H/S/T/Rx/Ry/Rz/U3/CX/CZ/SWAP/CCX), OpenQASM 2.0/3.0 + bounded if/for control flow (vql#11), Euler ZYZ, and SU(4) Cartan KAK decomposition.',
  },
  {
    name: 'vql.sim',
    target: 'Fused StateVector, Bit-Packed Clifford, Adjoint Diff, Lindblad RK4 & MPS',
    status: 'v0.3.0',
    summary:
      'Checked OOM admission controls, zero-alloc fused Complex[f64] StateVector, bit-packed u64 StabilizerTableau (500+ qubits), Kraus DensityMatrix + Lindblad RK4 master equation, Adjoint Differentiation, bounded MatrixProductState (50+ qubits via Pure-V Jacobi SVD), and stochastic trajectories.',
  },
  {
    name: 'vql.qis',
    target: 'Quantum Information, Tomography & Entanglement',
    status: 'v0.3.0',
    summary:
      'fidelity, trace_distance, purity, von_neumann_entropy, partial_trace, Pauli expectation values, Pauli state tomography (reconstruct_density_matrix_from_pauli), schmidt_coefficients, entanglement_entropy, concurrence, and negativity.',
  },
  {
    name: 'vql.algo',
    target: 'Reference Quantum Algorithms & Variational Solvers',
    status: 'v0.3.0',
    summary:
      'bell_pair, ghz_state, qft, iqft, deutsch_jozsa, grover_search, teleportation_circuit, qpe_circuit, bernstein_vazirani_circuit, qaoa_maxcut_circuit, shor_order_finding_15, and vqe_optimize_h2.',
  },
  {
    name: 'vql.qec',
    target: 'Circuit-Level Noise, 64-Shot Pauli-Frame QEC, DEM & Union-Find',
    status: 'v0.3.0',
    summary:
      'CircuitNoiseModel (depolarizing, amplitude/phase damping, reset/meas flips, vql#11), 64-shot Pauli-Frame QEC + DEM, Union-Find decoder, symplectic PauliString, Steane/Surface/Shor/CSS codes, and logical_error_rate.',
  },
  {
    name: 'vql.adapters.vsl',
    target: 'Isolated Optional VSL Statistics Bridge (-d vql_vsl)',
    status: 'v0.3.0',
    summary:
      'Strictly compile-gated (-d vql_vsl) bridge exporting probability summaries to VSL statistics without adding vsl to vql/v.mod dependencies.',
  },
];

export const VQL_MEMORY_BUDGETS: MemoryBudgetRow[] = [
  {
    simulator: 'StateVector (Complex[f64])',
    formula: '16 * (1 << n) bytes',
    guard: 'Reject n < 0 or n > 30 + 32-bit slice-element guard',
    sampleCap: '25 qubits = 512 MiB (default SimulationConfig cap); 30 qubits = 16 GiB',
  },
  {
    simulator: 'DensityMatrix (Complex[f64])',
    formula: '16 * (1 << (2 * n)) bytes',
    guard: 'Reject n < 0 or n > 15 + 32-bit slice-element guard',
    sampleCap: '12 qubits = 256 MiB; 13 qubits = 1 GiB (rejected under 512 MiB cap)',
  },
  {
    simulator: 'Clifford Stabilizer Tableau',
    formula: 'O(n^2) bits/bytes ((2n + 1) x (2n + 1))',
    guard: 'Explicit bounds check on n before allocation',
    sampleCap: '100–200+ qubit Clifford & QEC circuits in kilobytes',
  },
  {
    simulator: 'MatrixProductState (MPS)',
    formula: 'O(n * chi^2) Complex[f64] tensors',
    guard: 'Checked bond dimension chi + Pure-V complex Jacobi SVD truncation',
    sampleCap: '50+ qubit low-entanglement circuits (e.g., 50q GHZ + RZ at chi = 8)',
  },
];

export const VQL_BENCHMARKS: VqlBenchmarkRow[] = [
  {
    benchmark: 'StateVector (4L RY+RZ+CX)',
    size: 'n = 8',
    vqlMs: '0.007 ms',
    baseline: '53.38x faster than NumPy 2.5.5 (0.363 ms)',
    notes: 'Interleaved simd.F64x4 1q+CX fusion + zero-alloc execution (vql#29, ac17e38c), taskset -c 0.',
  },
  {
    benchmark: 'StateVector (4L RY+RZ+CX)',
    size: 'n = 12',
    vqlMs: '0.080 ms',
    baseline: '32.69x faster than NumPy (2.619 ms) · 1.05x faster than C11 (0.084 ms)',
    notes: 'Beats C11 -O3 -march=native -mavx2 -mfma reference on Ryzen 9 5900X (vql#29, ac17e38c).',
  },
  {
    benchmark: 'StateVector (4L RY+RZ+CX)',
    size: 'n = 14',
    vqlMs: '0.334 ms',
    baseline: '33.60x faster than NumPy (11.236 ms) · 1.21x faster than C11 (0.403 ms)',
    notes: 'L1 cache-blocked 1024-amplitude sub-circuit execution + 1q+CX fusion (vql#29, ac17e38c).',
  },
  {
    benchmark: 'StateVector (4L RY+RZ+CX)',
    size: 'n = 16',
    vqlMs: '1.496 ms',
    baseline: '31.98x faster than NumPy (47.838 ms) · 1.30x faster than C11 (1.944 ms)',
    notes: 'Beats C11 -O3 -march=native -mavx2 -mfma at 65,536 complex amplitudes (vql#29, ac17e38c).',
  },
  {
    benchmark: 'StabilizerTableau GHZ',
    size: 'n = 100 / 200 / 500',
    vqlMs: '0.090 ms / 0.348 ms / 2.694 ms',
    baseline: '29.4x (100q) · 55.8x (200q) vs v0.2.0',
    notes: 'Bit-packed u64 Clifford tableau scales cleanly to 500 qubits.',
  },
  {
    benchmark: 'Pauli-Frame Surface QEC',
    size: '10,000 shots (d = 5 / d = 7)',
    vqlMs: '3.809 ms / 10.214 ms',
    baseline: '3.37B shot-gates/s (d=5) · 3.63B shot-gates/s (d=7)',
    notes: '64-shot bit-packed Pauli-frame sampler + DEM (vql#9).',
  },
  {
    benchmark: 'Adjoint Diff vs Parameter-Shift',
    size: 'n = 12, 60 params',
    vqlMs: '0.566 ms',
    baseline: 'Parameter-shift: 25.596 ms (45.21x speedup)',
    notes: 'Exact gradient evaluation in a single reverse pass.',
  },
  {
    benchmark: 'Lindblad RK4 Master Equation',
    size: '20 steps (n = 2 / n = 4)',
    vqlMs: '0.042 ms / 0.314 ms',
    baseline: 'Pure-V open quantum system solver',
    notes: 'Density-matrix dissipation and decoherence integration (vql#9).',
  },
];

export const VQL_ACKNOWLEDGEMENTS: AcknowledgementItem[] = [
  {
    name: 'rroblf01/vqubit',
    url: 'https://github.com/rroblf01/vqubit',
    license: 'MIT License',
    role: 'Prior V + Python Cirq, Clifford Tableau & KAK Tooling',
    note: 'Pioneered Cirq-compatible quantum simulation, Aaronson-Gottesman Clifford tableau execution, and KAK decomposition workflows in V+Python extensions. Remains an independent external project under its own MIT copyright and license.',
  },
  {
    name: 'rroblf01/vcraft',
    url: 'https://github.com/rroblf01/vcraft',
    license: 'MIT License',
    role: 'V CPython ABI3 Native Extension Generator',
    note: 'Demonstrated native V-to-Python scientific bindings powering vqubit. VQL (vlang-science/vql) is a separate, ground-up Pure-V (dependencies: []) library built for native V applications, OOM admission controls, MPS/trajectory/QEC simulation, and Vlang Science governance.',
  },
];

export const VQL_DESIGN_SNIPPET = `import vql.algo
import vql.sim

fn main() {
	circ := algo.bell_pair(0, 1)! // little-endian: q0 = LSB (1 << 0)

	// Enforces checked i64 16 * 2^n admission control before allocation
	cfg := sim.SimulationConfig{
		max_memory_bytes: 512 * 1024 * 1024
		respect_host_mem: true
	}
	sv := sim.simulate_statevector(circ, cfg)!
	println(sv.probabilities()) // [0.5, 0.0, 0.0, 0.5]
}`;
