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
    operation: 'KeyGen / Encaps / Decaps',
    vpqcResult: '13.4 / 12.9 / 18.8 us',
    comparator: '1.59x / 1.39x / 1.41x faster than OpenSSL 4.1.1 (21.3 / 17.9 / 26.5 us)',
    notes: '4-way SIMD Keccak, cached H(ek), lazy Montgomery basemul; 100% pure V, LIBCRYPTO_COUNT=0 (vpqc#42, d5502b84).',
  },
  {
    primitive: 'ML-KEM-768',
    operation: 'KeyGen / Encaps / Decaps',
    vpqcResult: '22.3 / 19.5 / 27.1 us',
    comparator: '1.47x / 1.26x / 1.35x faster than OpenSSL 4.1.1 (32.7 / 24.5 / 36.5 us)',
    notes: 'Beats OpenSSL 4.1.1 across all 3 ML-KEM-768 ops; Valgrind ctgrind verified (vpqc#42).',
  },
  {
    primitive: 'ML-KEM-1024',
    operation: 'KeyGen / Encaps / Decaps',
    vpqcResult: '32.0 / 28.1 / 36.8 us',
    comparator: '1.54x / 1.17x / 1.32x faster than OpenSSL 4.1.1 (49.2 / 33.0 / 48.5 us)',
    notes: 'Beats OpenSSL 4.1.1 across all 9/9 ML-KEM-512/768/1024 ops (1.17x-1.59x faster).',
  },
  {
    primitive: 'ML-DSA-44',
    operation: 'KeyGen / Sign / Verify',
    vpqcResult: '36.5 / 89.1 / 16.2 us',
    comparator: 'OpenSSL 4.1.1: 39.9 / 80.5 / 31.0 us (1.09x keygen · 0.90x sign · 1.91x verify)',
    notes: 'Self-contained zero-alloc pure-V FIPS 204 engine; 2.59x / 1.92x / 1.87x vs v0.3.0 (vpqc#42).',
  },
  {
    primitive: 'ML-DSA-65',
    operation: 'KeyGen / Sign / Verify',
    vpqcResult: '69.9 / 141.8 / 21.2 us',
    comparator: 'OpenSSL 4.1.1: 78.4 / 139.9 / 51.2 us (1.12x keygen · 0.99x sign · 2.42x verify)',
    notes: '4-way SIMD SHAKE + lazy-reduction NTT; 2.36x / 2.32x / 1.95x vs v0.3.0 (vpqc#42).',
  },
  {
    primitive: 'ML-DSA-87',
    operation: 'KeyGen / Sign / Verify',
    vpqcResult: '91.2 / 157.0 / 29.9 us',
    comparator: 'OpenSSL 4.1.1: 107.7 / 181.9 / 88.7 us (1.18x keygen · 1.16x sign · 2.97x verify)',
    notes: 'Beats OpenSSL 4.1.1 on 3/3 ML-DSA keygen (1.09x-1.18x), 3/3 verify (1.91x-2.97x), and ML-DSA-87 sign (1.16x).',
  },
  {
    primitive: 'Pure-V SLH-DSA-SHAKE-128f',
    operation: 'KeyGen / Sign / Verify',
    vpqcResult: '679.7 / 16144.1 / 1083.5 us',
    comparator: '1.54x / 1.52x / 1.36x faster than OpenSSL 4.1.1 (1048.3 / 24579.4 / 1476.1 us)',
    notes: 'Beats OpenSSL 4.1.1 on 3/3 ops via 4-way SIMD SHAKE-256 + batched WOTS+/FORS; LIBCRYPTO_COUNT=0 (vpqc#42).',
  },
  {
    primitive: 'Pure-V SLH-DSA-SHA2-128f',
    operation: 'KeyGen / Sign / Verify',
    vpqcResult: '259.0 / 6351.5 / 445.0 us',
    comparator: '5.69x / 5.42x / 4.76x speedup vs v0.3.0 (OpenSSL HW SHA-NI: 203.1 / 4720.3 / 287.5 us)',
    notes: 'Cached PK.seed midstate + 8-way SIMD SHA-256; 100% pure V, LIBCRYPTO_COUNT=0 (vpqc#42).',
  },
  {
    primitive: 'X25519MLKEM768',
    operation: 'KeyGen / Encaps / Decaps',
    vpqcResult: '81.9 / 142.5 / 91.7 us',
    comparator: '1.89x / 2.12x / 1.74x speedup vs v0.3.0 (OpenSSL 4.1.1: 61.2 / 76.1 / 61.4 us)',
    notes: 'Constant-time zero-alloc Ref10 RFC 7748 X25519 + ML-KEM-768; opt-in experimental hybrid (vpqc#42).',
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
