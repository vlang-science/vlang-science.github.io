export interface VpqcSubpackage {
  name: string;
  standard: string;
  buildMode: string;
  status: 'v0.3.0 (Pure V)' | 'v0.3.0 (Pure V + FFI)';
  summary: string;
}

export interface VpqcBenchmarkRow {
  primitive: string;
  operation: string;
  vpqcResult: string;
  comparator: string;
  notes: string;
}

export interface VpqcAcknowledgementItem {
  name: string;
  url?: string;
  license: string;
  role: string;
  note: string;
}

export const VPQC_SUBPACKAGES: VpqcSubpackage[] = [
  {
    name: 'vpqc.subtle',
    standard: 'Constant-Time, CT Barrett & dudect Welch t-test',
    buildMode: 'Pure V (default)',
    status: 'v0.3.0 (Pure V)',
    summary:
      'Wraps V stdlib crypto.subtle, volatile zeroize(mut buf []u8), constant-time Barrett reduction, and dudect Welch t-test timing-leakage verification.',
  },
  {
    name: 'vpqc.mlkem',
    standard: 'NIST FIPS 203 (ML-KEM-512 / 768 / 1024)',
    buildMode: 'Pure V (default)',
    status: 'v0.3.0 (Pure V)',
    summary:
      'Zero-alloc stack SHAKE/NTT over Z_3329[X]/(X^256 + 1) with CT Barrett reduction, SampleNTT, SamplePolyCBD, implicit rejection, ek modulus checks, and OpenSSL 4.1.1 cross-checked KATs.',
  },
  {
    name: 'vpqc.mldsa',
    standard: 'NIST FIPS 204 (ML-DSA-44 / 65 / 87)',
    buildMode: 'Pure V (default)',
    status: 'v0.3.0 (Pure V)',
    summary:
      'Audited validation wrapper over V stdlib x.crypto.mldsa enforcing key/signature lengths, context bounds (<= 255 bytes), zeroization, and NIST KATs; Verify outperforms OpenSSL 4.1.1 across all 3 parameter sets.',
  },
  {
    name: 'vpqc.slhdsa',
    standard: 'NIST FIPS 205 (All 12/12 SLH-DSA Sets)',
    buildMode: 'Pure V (12/12 sets) + Optional -d vpqc_slhdsa_openssl',
    status: 'v0.3.0 (Pure V + FFI)',
    summary:
      'All 12/12 FIPS 205 parameter sets in Pure V with libcrypto_count=0 (cross-validated against OpenSSL 4.1.1), plus optional OpenSSL 3.5+ FFI cross-check provider behind -d vpqc_slhdsa_openssl.',
  },
  {
    name: 'vpqc.hybrid',
    standard: 'RFC 9180 PQ-Hybrid HPKE, X25519MLKEM768 & Ed25519+ML-DSA-65',
    buildMode: 'Pure V (default)',
    status: 'v0.3.0 (Pure V)',
    summary:
      'RFC 9180 PQ-Hybrid HPKE (X25519MLKEM768 + ChaCha20-Poly1305) alongside X25519+ML-KEM-768 and Ed25519+ML-DSA-65 hybrid combiners.',
  },
  {
    name: 'vpqc.envelope',
    standard: 'Authenticated PQC KEM-DEM',
    buildMode: 'Pure V (default)',
    status: 'v0.3.0 (Pure V)',
    summary:
      'End-to-end authenticated encryption envelope combining ML-KEM-768 or X25519MLKEM768 with HKDF-SHA256, AES-256-CTR, HMAC-SHA256, and ML-DSA-65 signatures.',
  },
  {
    name: 'vpqc.codec',
    standard: 'Bounded PEM Armor & NIST CSOR OIDs',
    buildMode: 'Pure V (default)',
    status: 'v0.3.0 (Pure V)',
    summary:
      'NIST PQC CSOR OIDs and strict size-capped PEM encode/decode helpers protecting parsers against oversized untrusted inputs.',
  },
  {
    name: 'vpqc.migration',
    standard: 'NIST IR 8547 & SP 800-227 (X.509 / PEM / CSR Auditor)',
    buildMode: 'Pure V (default)',
    status: 'v0.3.0 (Pure V)',
    summary:
      'Bounded recursive source, v.mod, and X.509/PEM/CSR cryptographic migration auditor with actionable V remediation snippets and JSON/Markdown reports.',
  },
];

export const VPQC_BENCHMARKS: VpqcBenchmarkRow[] = [
  {
    primitive: 'ML-KEM-512',
    operation: 'Full KeyGen+Encaps+Decaps cycle',
    vpqcResult: '65.6 µs/op',
    comparator: 'OpenSSL 4.1.1: 69.5 µs/op · 1.71x vs v0.2.0',
    notes: 'Beats OpenSSL 4.1.1 with zero-alloc stack SHAKE/NTT and CT Barrett (vpqc#10).',
  },
  {
    primitive: 'ML-KEM-768',
    operation: 'Full cycle / Decaps',
    vpqcResult: '102.5 µs/op (decaps 37.3 µs)',
    comparator: '1.82x vs v0.2.0 · OpenSSL 4.1.1 decaps: 37.8 µs',
    notes: 'Pure-V decaps outperforms OpenSSL 4.1.1 on single-core Ryzen 9 5900X.',
  },
  {
    primitive: 'ML-KEM-1024',
    operation: 'Full cycle / KeyGen',
    vpqcResult: '154.4 µs/op (keygen 49.4 µs)',
    comparator: '1.93x vs v0.2.0 · OpenSSL 4.1.1 keygen: 49.8 µs',
    notes: 'Pure-V keygen beats OpenSSL 4.1.1 at NIST Category 5.',
  },
  {
    primitive: 'ML-DSA-44 Verify',
    operation: 'Signature verification',
    vpqcResult: '30.8 µs',
    comparator: 'OpenSSL 4.1.1: 31.2 µs',
    notes: 'Pure-V beats OpenSSL 4.1.1 verify across all 3 FIPS 204 sizes.',
  },
  {
    primitive: 'ML-DSA-65 Verify',
    operation: 'Signature verification',
    vpqcResult: '41.6 µs',
    comparator: 'OpenSSL 4.1.1: 51.2 µs (1.23x faster)',
    notes: 'Single-core pinned (-prod), zero -lcrypto.',
  },
  {
    primitive: 'ML-DSA-87 Verify',
    operation: 'Signature verification',
    vpqcResult: '62.2 µs',
    comparator: 'OpenSSL 4.1.1: 89.1 µs (1.43x faster)',
    notes: 'NIST Category 5 verification speed advantage over OpenSSL 4.1.1.',
  },
  {
    primitive: 'Pure-V SLH-DSA-SHAKE-128f',
    operation: 'Stateless hash-based sign/verify',
    vpqcResult: '43.60 ms',
    comparator: '1.24x vs v0.2.0 · OpenSSL 4.1.1 cross-validated',
    notes: 'Zero -lcrypto; all 12/12 FIPS 205 parameter sets cross-validated vs OpenSSL 4.1.1.',
  },
  {
    primitive: 'HPKE X25519MLKEM768',
    operation: '1 KiB ChaCha20-Poly1305 seal / open',
    vpqcResult: '308.9 µs seal / 184.4 µs open',
    comparator: 'RFC 9180 PQ-Hybrid HPKE',
    notes: 'Pure-V post-quantum hybrid authenticated encryption (vpqc#10).',
  },
];

export const VPQC_HYGIENE_RULES = [
  {
    title: 'Zero Numerical / GPU Transitive Dependencies',
    detail:
      'vpqc/v.mod enforces dependencies: [] and CI import checks forbid importing vsl, vtl, or vql anywhere in vpqc.',
  },
  {
    title: 'CSPRNG-Only Production Randomness',
    detail:
      'Production keygen, encaps, sign, and seal draw entropy strictly from crypto.rand.bytes. Deterministic KAT helpers are suffixed *_derand / *_internal.',
  },
  {
    title: 'Pure-V 12/12 SLH-DSA + OpenSSL 3.5+ Isolation',
    detail:
      'v0.3.0 ships all 12/12 FIPS 205 SLH-DSA parameter sets in Pure V with libcrypto_count=0, while isolating V stdlib x.crypto.slhdsa strictly behind -d vpqc_slhdsa_openssl to prevent OpenSSL < 3.5 startup panics.',
  },
];

export const VPQC_ACKNOWLEDGEMENTS: VpqcAcknowledgementItem[] = [
  {
    name: 'bstnbuck/V-crypto',
    url: 'https://github.com/bstnbuck/V-crypto',
    license: 'MIT License',
    role: 'Prior Community Classical V Cryptography',
    note: 'Pioneered classical symmetric ciphers, block modes, and hash primitives in V (md4, ripemd160, salsa20, twofish, etc.). Separately maintained and licensed; VPQC is an independent vlang-science PQC library.',
  },
  {
    name: 'V Stdlib x.crypto.* & Go FIPS 140 Authors',
    url: 'https://github.com/vlang/v/tree/master/vlib/x/crypto',
    license: 'MIT / BSD-3-Clause',
    role: 'Upstream V Stdlib Cryptographic Foundations',
    note: 'Acknowledges V standard library contributors to x.crypto.mldsa (ported from Go crypto/internal/fips140/mldsa, BSD-3-Clause), x.crypto.slhdsa (MIT), and x.crypto.curve25519 (MIT).',
  },
  {
    name: 'NIST PQC & IETF Standards',
    license: 'Public Specifications',
    role: 'FIPS 203 · FIPS 204 · FIPS 205 · IR 8547 · SP 800-227',
    note: 'Implements NIST post-quantum standards (ML-KEM, ML-DSA, SLH-DSA), NIST IR 8547 / SP 800-227 migration guidance, and IETF draft-ietf-tls-ecdhe-mlkem, cross-checked against OpenSSL 4.1.1 and Python cryptography baselines.',
  },
];

export const VPQC_DESIGN_SNIPPET = `import vpqc.mlkem
import vpqc.subtle

fn main() {
	ek, mut dk := mlkem.keygen(.ml_kem_768)!
	defer {
		dk.zeroize()
	}

	ct, mut ss_sender := mlkem.encaps(&ek)!
	mut ss_receiver := mlkem.decaps(&dk, ct)!
	defer {
		subtle.zeroize(mut ss_sender)
		subtle.zeroize(mut ss_receiver)
	}
}`;
