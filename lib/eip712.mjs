// Domain + tipe EIP-712 voucher mHASH — HARUS SAMA dengan HashMined.sol.
// Satu sumber kebenaran untuk backend, test, dan (nanti) skrip apapun yang
// memverifikasi voucher.
export const VOUCHER_DOMAIN_NAME = "HashMined";
export const VOUCHER_DOMAIN_VERSION = "1";
export const VOUCHER_TYPES = {
  Claim: [
    { name: "wallet", type: "address" },
    { name: "cumulativeMined", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ],
};

export function voucherDomain(chainId, minedAddress) {
  return {
    name: VOUCHER_DOMAIN_NAME,
    version: VOUCHER_DOMAIN_VERSION,
    chainId,
    verifyingContract: minedAddress,
  };
}
