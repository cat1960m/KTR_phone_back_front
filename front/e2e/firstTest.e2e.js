describe("App Launch", () => {
  it("should show the home screen", async () => {
    await expect(element(by.id("home-screen"))).toBeVisible();
  });
});
