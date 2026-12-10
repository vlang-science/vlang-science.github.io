export interface PlannedSubpackage {
  name: string;
  target: string;
  status: 'v0.1.0' | 'Roadmap';
  summary: string;
}

export interface MemoryBudgetRow {
  simulator: string;
  formula: string;
  guard: string;
  sampleCap: string;
}

export const VQL_SUBPACKAGES: PlannedSubpackage[] = [
  {
    name: 'vql.core',
    target: 'Qubits, Gates, Circuit, OpenQASM',
    status: 'v0.1.0',
    summary:
      'Qubit registers, standard & parameterized gates (X, Y, Z, H, S, T, Rx/Ry/Rz, U3, CX, CZ, SWAP, CCX), fluent Circuit builder, and OpenQASM 2.0/3.0 export & import.',
  },
  {
    name: 'vql.sim',
    target: 'StateVector, DensityMatrix, Stabilizer, Memory Guard',
    status: 'v0.1.0',
    summary:
      'Pre-execution OOM admission control (memory.v), Complex[f64] StateVector, noisy DensityMatrix with Kraus channels, and O(n^2) Aaronson-Gottesman Clifford tableau.',
  },
  {
    name: 'vql.qis',
    target: 'Quantum Information Metrics',
    status: 'v0.1.0',
    summary:
      'fidelity, trace_distance, purity Tr(rho^2), von_neumann_entropy, reduced density matrices via partial_trace, and Pauli expectation values verified against NumPy.',
  },
  {
    name: 'vql.algo',
    target: 'Reference Quantum Algorithms',
    status: 'v0.1.0',
    summary:
      'bell_pair, ghz_state, qft, iqft, deutsch_jozsa, grover_search, and vqe_hardware_efficient_ansatz reference circuits.',
  },
  {
    name: 'vql.qec',
    target: 'QEC Codes & Syndrome Decoders',
    status: 'v0.1.0',
    summary:
      'Symplectic PauliString, bit_flip_3, phase_flip_3, steane_7_1_3, surface_distance_3 stabilizers, syndrome extraction, and lookup/minimum-weight decoding.',
  },
  {
    name: 'Tensor-Network / MPS',
    target: 'Large-Scale Non-Clifford Simulation',
    status: 'Roadmap',
    summary:
      'Matrix Product State and tensor-network contraction backends planned as a follow-up phase beyond v0.1.0.',
  },
];

export const VQL_MEMORY_BUDGETS: MemoryBudgetRow[] = [
  {
    simulator: 'StateVector (Complex[f64])',
    formula: '16 * (1 << n) bytes',
    guard: 'Reject n < 0 or n > 60 before bit-shift',
    sampleCap: '25 qubits = 512 MiB (default SimulationConfig cap); 30 qubits = 16 GiB',
  },
  {
    simulator: 'DensityMatrix (Complex[f64])',
    formula: '16 * (1 << (2 * n)) bytes',
    guard: 'Reject n < 0 or n > 30 before bit-shift',
    sampleCap: '12 qubits = 256 MiB; 13 qubits = 1 GiB (rejected under 512 MiB cap)',
  },
  {
    simulator: 'Clifford Stabilizer Tableau',
    formula: 'O(n^2) bits/bytes ((2n + 1) x (2n + 1))',
    guard: 'Explicit bounds check on n before allocation',
    sampleCap: '100+ qubit Clifford & QEC circuits in kilobytes',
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
