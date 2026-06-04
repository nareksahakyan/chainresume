// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract ChainResume {
    struct Experience {
        string role;
        string company;
        string period;
        string description;
        uint256 verifications;
        uint256 addedAt;
    }

    mapping(address => Experience[]) private resumes;
    mapping(address => mapping(uint256 => mapping(address => bool))) public hasVerified;
    mapping(address => string) public displayName;
    mapping(address => string) public bio;

    function setProfile(string calldata name, string calldata userBio) external {
        displayName[msg.sender] = name;
        bio[msg.sender] = userBio;
    }

    function addExperience(string calldata role, string calldata company, string calldata period, string calldata description) external returns (uint256) {
        uint256 id = resumes[msg.sender].length;
        resumes[msg.sender].push(Experience(role, company, period, description, 0, block.timestamp));
        return id;
    }

    function verify(address person, uint256 expIdx) external {
        require(person != msg.sender, "Can't verify own");
        require(!hasVerified[person][expIdx][msg.sender], "Already verified");
        hasVerified[person][expIdx][msg.sender] = true;
        resumes[person][expIdx].verifications++;
    }

    function getResume(address addr) external view returns (Experience[] memory) { return resumes[addr]; }
    function getExperienceCount(address addr) external view returns (uint256) { return resumes[addr].length; }
}
