import Foundation

// When the phone refreshes its session around a call to the site (#293).
//
// supabase-swift hands back the stored token until it has under 30 seconds
// left. That margin covers a small request, not a photo identification: the
// body is several JPEGs, and Vercel starts the route only once the whole
// upload has arrived. On a slow connection a token that had 40 seconds left
// when the upload began was expired by the time the route checked it, and the
// collector saw "Could not verify your session" while still signed in.
//
// The site's routes check the token before they do or spend anything, so a
// 401 means nothing happened and one retry with a fresh token is safe.
enum SiteAuth {
    // Long enough for a slow photo upload, short enough that a token is not
    // refreshed on almost every call (they last an hour).
    static let minimumLifetime: TimeInterval = 120

    static func needsRefresh(expiresAt: Date, now: Date = Date()) -> Bool {
        expiresAt.timeIntervalSince(now) < minimumLifetime
    }

    // Only the site's "who are you?" answer is worth a refresh. Any other
    // refusal would only be repeated.
    static func shouldRetryWithFreshToken(status: Int, attempt: Int) -> Bool {
        status == 401 && attempt == 0
    }
}
