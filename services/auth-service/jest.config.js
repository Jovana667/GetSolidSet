/** Jest configuration: run TypeScript tests from the tests/ folder using ts-jest */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/tests"],
};