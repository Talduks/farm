// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract SpeedNFT is ERC721, Ownable {
    uint256 private _nextTokenId;
    mapping(uint256 => uint256) public farmingSpeeds;

    constructor() ERC721("Speed NFT", "SPDNFT") Ownable(msg.sender) {}

    function mint(address to, uint256 speed) external onlyOwner {
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        farmingSpeeds[tokenId] = speed;
    }

    function getFarmingSpeed(uint256 tokenId) external view returns (uint256) {
        return farmingSpeeds[tokenId];
    }
}
