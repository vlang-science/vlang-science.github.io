export interface VpqcSubpackage {
  name: string;
  standard: string;
  buildMode: string;
  status: 'v0.2.0 (Pure V)' | 'v0.2.0 (Pure V + FFI)';
  summary: string;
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
    standard: 'Constant-time & Memory Wipe Hygiene',
    buildMode: 'Pure V (default)',
    status: 'v0.2.0 (Pure V)',
    summary:
      'Wraps V stdlib crypto.subtle (constant_time_compare, constant_time_copy, constant_time_select) and provides zeroize(mut buf []u8) with a volatile C memory-barrier wipe.',
  },
  {
    name: 'vpqc.mlkem',
    standard: 'NIST FIPS 203 (ML-KEM-512 / 768 / 1024)',
    buildMode: 'Pure V (default)',
    status: 'v0.2.0 (Pure V)',
    summary:
      'Pure-V NTT over Z_3329[X]/(X^256 + 1), SampleNTT, SamplePolyCBD, ByteEncode/Decode, K-PKE, KeyGen/Encaps/Decaps with constant-time implicit rejection, ek modulus checks, and OpenSSL 4.1.1 cross-checked KATs.',
  },
  {
    name: 'vpqc.mldsa',
    standard: 'NIST FIPS 204 (ML-DSA-44 / 65 / 87)',
    buildMode: 'Pure V (default)',
    status: 'v0.2.0 (Pure V)',
    summary:
      'Audited validation wrapper around V stdlib x.crypto.mldsa enforcing key/signature lengths, context bounds (<= 255 bytes), zeroization helpers, and NIST KAT coverage.',
  },
  {
    name: 'vpqc.slhdsa',
    standard: 'NIST FIPS 205 (SLH-DSA)',
    buildMode: 'Pure V (SHAKE-128f/128s) + Optional -d vpqc_slhdsa_openssl',
    status: 'v0.2.0 (Pure V + FFI)',
    summary:
      '100% Pure-V SLH-DSA-SHAKE-128f and SLH-DSA-SHAKE-128s with zero -lcrypto linkage (cross-checked against OpenSSL 4.1.1), plus optional OpenSSL 3.5+ FFI provider for all 12 FIPS 205 parameter sets behind -d vpqc_slhdsa_openssl.',
  },
  {
    name: 'vpqc.hybrid',
    standard: 'X25519MLKEM768 & Ed25519+ML-DSA-65',
    buildMode: 'Pure V (default)',
    status: 'v0.2.0 (Pure V)',
    summary:
      'Composes x.crypto.curve25519 + vpqc.mlkem (IETF draft-ietf-tls-ecdhe-mlkem) and crypto.ed25519 + vpqc.mldsa hybrid signatures with labeled SHA3-256 / HKDF-SHA256 combiners.',
  },
  {
    name: 'vpqc.envelope',
    standard: 'Authenticated PQC KEM-DEM',
    buildMode: 'Pure V (default)',
    status: 'v0.2.0 (Pure V)',
    summary:
      'End-to-end authenticated encryption envelope combining ML-KEM-768 or X25519MLKEM768 with HKDF-SHA256, AES-256-CTR, HMAC-SHA256, and ML-DSA-65 signatures.',
  },
  {
    name: 'vpqc.codec',
    standard: 'Bounded PEM Armor & NIST CSOR OIDs',
    buildMode: 'Pure V (default)',
    status: 'v0.2.0 (Pure V)',
    summary:
      'NIST PQC CSOR OIDs and strict size-capped PEM encode/decode helpers protecting parsers against oversized untrusted inputs.',
  },
  {
    name: 'vpqc.migration',
    standard: 'NIST IR 8547 & SP 800-227',
    buildMode: 'Pure V (default)',
    status: 'v0.2.0 (Pure V)',
    summary:
      'Bounded recursive source and v.mod cryptographic inventory scanner with actionable V remediation snippets and JSON/Markdown migration reports.',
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
    title: 'Pure-V SLH-DSA + OpenSSL 3.5+ Isolation',
    detail:
      'v0.2.0 ships Pure-V SLH-DSA-SHAKE-128f/128s with zero -lcrypto linkage, while isolating V stdlib x.crypto.slhdsa strictly behind -d vpqc_slhdsa_openssl to prevent OpenSSL < 3.5 startup panics.',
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
