export interface PlannedSubpackage {
  name: string;
  target: string;
  status: 'Staged (M4)' | 'Roadmap';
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
    status: 'Staged (M4)',
    summary:
      'Qubit registers, standard 1/2/3-qubit gates (X, Y, Z, H, S, T, Rx/Ry/Rz, U3, CX, CZ, SWAP, CCX), fluent Circuit builder, and OpenQASM 2.0 subset export/import.',
  },
  {
    name: 'vql.sim',
    target: 'StateVector, DensityMatrix, Stabilizer, Memory Guard',
    status: 'Staged (M4)',
    summary:
      'Pre-execution OOM admission control (memory.v), Complex[f64] StateVector, noisy DensityMatrix with Kraus channels, and O(n^2) Aaronson-Gottesman Clifford tableau.',
  },
  {
    name: 'vql.qis',
    target: 'Quantum Information Metrics',
    status: 'Staged (M4)',
    summary:
      'State fidelity, purity Tr(rho^2), von Neumann entropy, reduced density matrices via partial trace, and Pauli expectation values verified against NumPy.',
  },
  {
    name: 'vql.algo',
    target: 'Reference Quantum Algorithms',
    status: 'Staged (M4)',
    summary:
      'Canonical Bell and GHZ states, Quantum Fourier Transform (QFT), Grover search, Deutsch-Jozsa, and parameterized VQE ansatz circuits.',
  },
  {
    name: 'vql.qec',
    target: 'QEC Codes & Syndrome Decoders',
    status: 'Staged (M4)',
    summary:
      'Pauli strings, bit-flip and phase-flip [[3,1,1]] codes, Steane [[7,1,3]], distance-3 surface-code stabilizers, syndrome extraction, and lookup/MWPM-style decoding.',
  },
  {
    name: 'Tensor-Network / MPS',
    target: 'Post-M4 Large-Scale Simulation',
    status: 'Roadmap',
    summary:
      'Matrix Product State and tensor-network contraction backends deferred to a follow-up phase after core simulators stabilize.',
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

export const VQL_DESIGN_SNIPPET = `// Staged API design (ADR-003) — pending Gate 2 & repository creation
import vql.core
import vql.sim

fn main() {
	mut circ := core.new_circuit(2)! // little-endian: q0 = LSB (1 << 0)
	circ.h(0)!
	circ.cx(0, 1)!

	// Enforces checked i64 16 * 2^n admission control before allocation
	cfg := sim.SimulationConfig{
		max_memory_bytes: 512 * 1024 * 1024
		respect_host_mem: true
	}
	state := sim.run_statevector(circ, cfg)!
	println(state.probabilities()) // [0.5, 0.0, 0.0, 0.5]
}`;
