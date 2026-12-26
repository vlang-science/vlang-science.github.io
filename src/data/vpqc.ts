export interface VpqcSubpackage {
  name: string;
  standard: string;
  buildMode: string;
  status: 'Pre-Audit Standardized' | 'Pre-Audit Utility' | 'Experimental (Opt-In Only)';
  defaultEnabled: boolean;
  summary: string;
}

export interface VpqcAuditFinding {
  id: string;
  severity: 'HIGH' | 'MEDIUM';
  packageName: string;
  finding: string;
  remediation: string;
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
    standard: 'crypto.subtle.secure_zero, CT Barrett, vlib/quick & dudect',
    buildMode: 'Pure V (default)',
    status: 'Pre-Audit Utility',
    defaultEnabled: true,
    summary:
      'Wraps V 0.5.3 crypto.subtle.secure_zero for secret buffer wiping, constant-time Barrett reduction, vlib/quick randomized property tests, and dudect Welch t-test timing-leakage checks.',
  },
  {
    name: 'vpqc.mlkem',
    standard: 'NIST FIPS 203 (ML-KEM-512 / 768 / 1024)',
    buildMode: 'Pure V (default)',
    status: 'Pre-Audit Standardized',
    defaultEnabled: true,
    summary:
      'Zero-alloc stack SHAKE/NTT over Z_3329[X]/(X^256 + 1) with CT Barrett reduction, Sec 7.2 ek modulus checks (< 3329), Sec 7.3 H(ek), implicit rejection, and OpenSSL 4.1.1 KATs.',
  },
  {
    name: 'vpqc.mldsa',
    standard: 'NIST FIPS 204 (ML-DSA-44 / 65 / 87) + ACVP Cross-Verification',
    buildMode: 'Pure V (default)',
    status: 'Pre-Audit Standardized',
    defaultEnabled: true,
    summary:
      'Validation wrapper over V stdlib x.crypto.mldsa enforcing key/signature lengths, context bounds (<= 255 bytes), NIST ACVP cross-verification, and OpenSSL 4.1.1 KATs. Inner x.crypto.mldsa heap slices (s1/s2/t0) remain logged as a Gate B v1.0.0 blocker.',
  },
  {
    name: 'vpqc.slhdsa',
    standard: 'NIST FIPS 205 (All 12/12 SLH-DSA Sets)',
    buildMode: 'Pure V (12/12 sets) + Optional -d vpqc_slhdsa_openssl',
    status: 'Pre-Audit Standardized',
    defaultEnabled: true,
    summary:
      'All 12/12 FIPS 205 parameter sets in Pure V with libcrypto_count=0 (cross-validated against OpenSSL 4.1.1), plus optional OpenSSL 3.5+ FFI cross-check provider behind -d vpqc_slhdsa_openssl.',
  },
  {
    name: 'vpqc.hpke (default)',
    standard: 'RFC 9180 Sec 4.1 DHKEM(X25519, HKDF-SHA256) via crypto.x25519 (0x0020)',
    buildMode: 'Pure V (default)',
    status: 'Pre-Audit Standardized',
    defaultEnabled: true,
    summary:
      'Default CipherSuite.kem is standardized classical RFC 9180 DHKEM(X25519, HKDF-SHA256) Base-mode HPKE backed by V 0.5.3 crypto.x25519 and verified byte-for-byte against RFC 9180 Appendix A.1.1.',
  },
  {
    name: 'vpqc.hpke (PQ suites)',
    standard: 'IETF draft-ietf-hpke-pq / X-Wing (0x0041, 0x647a)',
    buildMode: 'Gated (allow_experimental_unaudited: true)',
    status: 'Experimental (Opt-In Only)',
    defaultEnabled: false,
    summary:
      'Not finalized in RFC 9180 alone. v0.4.0 switches .x25519_mlkem768 to X-Wing ct_T || pk_T binding and rejects PQ-HPKE calls by default unless allow_experimental_unaudited: true is explicitly passed.',
  },
  {
    name: 'vpqc.hybrid',
    standard: 'Draft / Custom X25519MLKEM768, SecP256r1MLKEM768 (TLS 0x11eb), X448MLKEM1024 & Ed25519+ML-DSA-65',
    buildMode: 'Gated (allow_experimental_unaudited: true)',
    status: 'Experimental (Opt-In Only)',
    defaultEnabled: false,
    summary:
      'Pure-V hybrid KEMs (X-Wing X25519MLKEM768, TLS 0x11eb SecP256r1MLKEM768 in P-256 || ML-KEM order, Pure-V RFC 7748 X448 + ML-KEM-1024) and Ed25519+ML-DSA-65 composite signatures, isolated behind explicit allow_experimental_unaudited: true opt-in.',
  },
  {
    name: 'vpqc.envelope',
    standard: 'Custom VPQC v1 KEM-DEM Format',
    buildMode: 'Gated (allow_experimental_unaudited: true)',
    status: 'Experimental (Opt-In Only)',
    defaultEnabled: false,
    summary:
      'Custom VPQC v1 wire format (not CMS RFC 5652 / COSE RFC 9052). Disabled by default in v0.4.0; fixed require_signature bypass bug and tracked RecipientSecretKey zeroization.',
  },
  {
    name: 'vpqc.codec',
    standard: 'Bounded Raw-Key PEM, Strict DER SPKI / PKCS#8 & NIST CSOR OIDs',
    buildMode: 'Pure V (default)',
    status: 'Pre-Audit Utility',
    defaultEnabled: true,
    summary:
      'All 18 NIST CSOR OIDs, size-capped raw-key PEM armor, strict ASN.1 DER SubjectPublicKeyInfo (SPKI), and RFC 9881/9935 PKCS#8 PrivateKeyInfo supporting all 3 CHOICE arms (seed [0], expandedKey, both) with secret-buffer zeroization.',
  },
  {
    name: 'vpqc.migration',
    standard: 'NIST IR 8547 & SP 800-227 (X.509 / PEM / CSR Auditor)',
    buildMode: 'Pure V (default)',
    status: 'Pre-Audit Utility',
    defaultEnabled: true,
    summary:
      'Bounded recursive source, v.mod, and X.509/PEM/CSR cryptographic migration auditor recommending FIPS 203/204/205 defaults over un-gated hybrid/envelope snippets.',
  },
];

export const VPQC_AUDIT_FINDINGS: VpqcAuditFinding[] = [
  {
    id: 'AUDIT-01',
    severity: 'HIGH',
    packageName: 'vpqc.hpke',
    finding:
      'v0.3.0 falsely labeled PQ-HPKE (0x0041, 0x647a) as RFC 9180 compliant, defaulted CipherSuite.kem to .x25519_mlkem768, and omitted X-Wing ct_T || pk_T combiner binding.',
    remediation:
      'v0.4.0 sets RFC 9180 Appendix A.1.1 DHKEM(X25519, HKDF-SHA256) (0x0020) as default, implements X-Wing ct_T || pk_T binding, and gates all PQ-HPKE suites behind allow_experimental_unaudited: true.',
  },
  {
    id: 'AUDIT-02',
    severity: 'HIGH',
    packageName: 'vpqc.hybrid',
    finding:
      'Custom domain combiners (vpqc-x25519-mlkem768-v1, vpqc-ed25519-mldsa65-v1) were exposed by default rather than finalized IETF TLS / LAMPS composite formats.',
    remediation:
      'All hybrid KEM and composite signature keygen, decode, encaps, decaps, sign, and verify APIs reject calls by default unless allow_experimental_unaudited: true is explicitly supplied.',
  },
  {
    id: 'AUDIT-03',
    severity: 'HIGH',
    packageName: 'vpqc.envelope',
    finding:
      'Custom VPQC v1 wire format was enabled by default and open(..., require_signature: true) without expected_signer silently skipped signature verification.',
    remediation:
      'Gated all envelope APIs behind allow_experimental_unaudited: true, switched to X-Wing combiner, enforced expected_signer != none when require_signature: true, and tracked zeroized flags.',
  },
  {
    id: 'AUDIT-04',
    severity: 'MEDIUM',
    packageName: 'vpqc.mldsa',
    finding:
      'subtle.wipe_bytes wipes inline struct fields on x.crypto.mldsa.PrivateKey, but private heap slices (s1, s2, t0) cannot be mutated outside vlib/x/crypto/mldsa.',
    remediation:
      'Explicitly logged as Gate B production certification blocker before v1.0.0 in docs/EXPERT_REVIEW_GATE.md.',
  },
  {
    id: 'AUDIT-05',
    severity: 'MEDIUM',
    packageName: 'vpqc.codec & migration',
    finding:
      'Raw-key PEM armor is not ASN.1 DER SPKI/PKCS#8, and v0.3.0 migration snippets referenced un-gated hybrid/envelope helpers.',
    remediation:
      'Documented raw-key PEM contract, logged SPKI/PKCS#8 as Gate D, and updated migration snippets to recommend standardized FIPS 203/204/205 primitives.',
  },
];

export const VPQC_BENCHMARKS: VpqcBenchmarkRow[] = [
  {
    primitive: 'ML-KEM-512',
    operation: 'Full KeyGen+Encaps+Decaps cycle',
    vpqcResult: '65.6 µs/op',
    comparator: 'OpenSSL 4.1.1: 69.5 µs/op · 1.71x vs v0.2.0',
    notes: 'Beats OpenSSL 4.1.1 with zero-alloc stack SHAKE/NTT and CT Barrett.',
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
];

export const VPQC_HYGIENE_RULES = [
  {
    title: 'Zero Numerical / GPU Transitive Dependencies',
    detail:
      'vpqc/v.mod enforces dependencies: [] and tools/check_isolation.py forbids importing vsl, vtl, vql, vdl, or langchainv anywhere in vpqc.',
  },
  {
    title: 'No Unaudited Drafts as Production Defaults',
    detail:
      'v0.4.0 defaults HPKE to standardized RFC 9180 DHKEM(X25519) and gates PQ-HPKE, hybrid combiners, and VPQC v1 envelopes behind explicit allow_experimental_unaudited: true.',
  },
  {
    title: 'v1.0.0 Expert Review Production Blocker',
    detail:
      'Internal KATs, OpenSSL 4.1.1 checks, and dudect Welch t-tests do not substitute for external review: v1.0.0 certification is explicitly blocked pending independent cryptographic audit.',
  },
];

export const VPQC_ACKNOWLEDGEMENTS: VpqcAcknowledgementItem[] = [
  {
    name: 'bstnbuck/V-crypto',
    url: 'https://github.com/bstnbuck/V-crypto',
    license: 'MIT License',
    role: 'Prior Community Classical V Cryptography',
    note: 'Pioneered classical symmetric ciphers, block modes, and hash primitives in V. Separately maintained and licensed; VPQC is an independent vlang-science PQC library.',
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
    role: 'FIPS 203 · FIPS 204 · FIPS 205 · RFC 9180 · IR 8547',
    note: 'Implements NIST FIPS 203/204/205, RFC 9180 DHKEM(X25519), and NIST IR 8547 / SP 800-227 migration guidance, cross-checked against OpenSSL 4.1.1 and Python cryptography 51.0.1.',
  },
];

export const VPQC_DESIGN_SNIPPET = `import vpqc.hpke
import vpqc.subtle

fn main() {
	// Standardized RFC 9180 Base-mode HPKE using DHKEM(X25519, HKDF-SHA256)
	pk, mut sk := hpke.generate_keypair(.dhkem_x25519_hkdf_sha256)!
	defer {
		sk.zeroize()
	}

	suite := hpke.CipherSuite{} // default: RFC 9180 DHKEM(X25519)
	enc, ct := hpke.seal(&pk, 'info'.bytes(), 'aad'.bytes(), 'hello pqc'.bytes(), suite)!
	mut pt := hpke.open(&sk, enc, 'info'.bytes(), 'aad'.bytes(), ct, suite)!
	defer {
		subtle.zeroize(mut pt)
	}
}`;
