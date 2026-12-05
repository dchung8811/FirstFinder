import Foundation
import XCTest
@testable import FirstFinder

// #293: a photo upload outlasted the SDK's 30-second margin and reached the
// site with an expired token.
final class SiteAuthTests: XCTestCase {
    private let now = Date(timeIntervalSince1970: 1_800_000_000)

    func testATokenTheSDKWouldStillSendIsRefreshedBeforeAPhotoUpload() {
        // 40 seconds left: past supabase-swift's 30-second margin, so it would
        // hand this token back as is. Too little for a slow upload.
        XCTAssertTrue(SiteAuth.needsRefresh(expiresAt: now.addingTimeInterval(40), now: now))
    }

    func testAnExpiredTokenIsRefreshed() {
        XCTAssertTrue(SiteAuth.needsRefresh(expiresAt: now.addingTimeInterval(-5), now: now))
    }

    func testAFreshTokenIsSentAsIs() {
        // Tokens last an hour; most calls must not cost a refresh.
        XCTAssertFalse(SiteAuth.needsRefresh(expiresAt: now.addingTimeInterval(3_600), now: now))
        XCTAssertFalse(SiteAuth.needsRefresh(expiresAt: now.addingTimeInterval(SiteAuth.minimumLifetime), now: now))
    }

    func testOnlyAFirstUnauthorizedAnswerIsRetried() {
        XCTAssertTrue(SiteAuth.shouldRetryWithFreshToken(status: 401, attempt: 0))
        // A second refusal with a fresh token is real; don't loop.
        XCTAssertFalse(SiteAuth.shouldRetryWithFreshToken(status: 401, attempt: 1))
        // The daily cap, a bad photo, a server error: a new token changes nothing.
        for status in [200, 400, 403, 429, 500] {
            XCTAssertFalse(SiteAuth.shouldRetryWithFreshToken(status: status, attempt: 0), "\(status)")
        }
    }
}
