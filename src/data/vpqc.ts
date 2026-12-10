export interface VpqcSubpackage {
  name: string;
  standard: string;
  buildMode: string;
  status: 'Staged (M5)' | 'Gated FFI (M5)';
  summary: string;
}

export const VPQC_SUBPACKAGES: VpqcSubpackage[] = [
  {
    name: 'vpqc.subtle',
    standard: 'Constant-time & Memory Wipe Hygiene',
    buildMode: 'Pure V (default)',
    status: 'Staged (M5)',
    summary:
      'Wraps V stdlib crypto.subtle (constant_time_compare, constant_time_copy, constant_time_select) and provides zeroize(mut buf []u8) with a barrier/volatile wipe pattern.',
  },
  {
    name: 'vpqc.mlkem',
    standard: 'NIST FIPS 203 (ML-KEM-512 / 768 / 1024)',
    buildMode: 'Pure V (default)',
    status: 'Staged (M5)',
    summary:
      'Pure-V NTT over Z_3329[X]/(X^256 + 1), SampleNTT, SamplePolyCBD, ByteEncode/Decode, K-PKE, KeyGen/Encaps/Decaps with constant-time implicit rejection and full modulus validation.',
  },
  {
    name: 'vpqc.mldsa',
    standard: 'NIST FIPS 204 (ML-DSA-44 / 65 / 87)',
    buildMode: 'Pure V (default)',
    status: 'Staged (M5)',
    summary:
      'Audited validation wrapper around V stdlib x.crypto.mldsa enforcing key/signature lengths, context bounds (<= 255 bytes), zeroization helpers, and NIST KAT coverage.',
  },
  {
    name: 'vpqc.slhdsa',
    standard: 'NIST FIPS 205 (SLH-DSA, 12 parameter sets)',
    buildMode: 'Optional -d vpqc_slhdsa_openssl',
    status: 'Gated FFI (M5)',
    summary:
      'Capability-gated OpenSSL 3.5+ FFI provider via paired conditional files. Default Pure-V builds link zero -lcrypto, never panic on OpenSSL < 3.5, and report is_available() == false.',
  },
  {
    name: 'vpqc.hybrid',
    standard: 'IETF draft-ietf-tls-ecdhe-mlkem (X25519MLKEM768)',
    buildMode: 'Pure V (default)',
    status: 'Staged (M5)',
    summary:
      'Composes x.crypto.curve25519 + vpqc.mlkem with explicit SHA3-256 / HKDF combiners, cross-checked differentially against Python cryptography X25519/SHA3/HKDF.',
  },
  {
    name: 'vpqc.migration',
    standard: 'NIST IR 8547 & SP 800-227',
    buildMode: 'Pure V (default)',
    status: 'Staged (M5)',
    summary:
      'Cryptographic inventory scanner classifying primitives into quantum-vulnerable, quantum-weakened, pqc-standardized, or hybrid-recommended with JSON/Markdown reports.',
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
      'Production keygen, encaps, and sign draw entropy strictly from crypto.rand.bytes. Deterministic KAT helpers are suffixed *_derand / *_internal.',
  },
  {
    title: 'OpenSSL 3.5+ SLH-DSA Isolation',
    detail:
      'V stdlib x.crypto.slhdsa unconditionally emits #flag -lcrypto and panics on OpenSSL < 3.5; vpqc isolates it strictly behind -d vpqc_slhdsa_openssl.',
  },
];

export const VPQC_DESIGN_SNIPPET = `// Staged API design (ADR-004) — pending Gate 2 & repository creation
import vpqc.mlkem
import vpqc.subtle

fn main() {
	mut dk, ek := mlkem.keygen_768()!
	defer {
		subtle.zeroize(mut dk)
	}

	ct, mut ss_sender := mlkem.encaps_768(ek)!
	mut ss_receiver := mlkem.decaps_768(dk, ct)!
	defer {
		subtle.zeroize(mut ss_sender)
		subtle.zeroize(mut ss_receiver)
	}
}`;
