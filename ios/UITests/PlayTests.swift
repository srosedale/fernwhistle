import XCTest

/// Plays the start of the game in the real app: a new player, a walk, then a relaunch that must find the same player.
final class PlayTests: XCTestCase {
    private func shot(_ name: String) {
        let a = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        a.name = name; a.lifetime = .keepAlways; add(a)
    }

    func testNewPlayerIsRemembered() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launch()
        let start = app.webViews.buttons["Start exploring"]
        XCTAssertTrue(start.waitForExistence(timeout: 60))
        XCTAssertFalse(app.webViews.staticTexts.matching(NSPredicate(format: "label CONTAINS 'Add to Home Screen'")).firstMatch.exists)
        shot("1-title")
        start.tap()
        let name = app.webViews.textFields["Your name"]
        XCTAssertTrue(name.waitForExistence(timeout: 10))
        name.tap(); name.typeText("Fern")
        shot("2-name")
        app.webViews.buttons["Play"].tap()
        XCTAssertTrue(app.webViews.buttons["Menu"].waitForExistence(timeout: 10))
        sleep(2)
        let from = app.coordinate(withNormalizedOffset: CGVector(dx: 0.4, dy: 0.6))
        from.press(forDuration: 0.1, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.8, dy: 0.6)), withVelocity: .slow, thenHoldForDuration: 1)
        shot("3-town")
        XCUIDevice.shared.orientation = .landscapeLeft; sleep(2)
        shot("4-sideways")
        XCUIDevice.shared.orientation = .portrait; sleep(1)
        XCUIDevice.shared.press(.home); sleep(3)
        app.terminate()
        app.launch()
        XCTAssertTrue(app.webViews.buttons["Playing as Fern · Change"].waitForExistence(timeout: 30))
        shot("5-again")
    }
}
