// AddCardIntent.swift — the "Add Card" seam for Apple Shortcuts.
//
// R-INTENT (roadmap; proposed by Pilot tester A on the launch post,
// 2026-09-10, with her Shortcut half already prototyped). One intent,
// big reach: Shortcuts users can pipe Reminders, other task apps, or
// Siri into the deck. The community builds the last mile.
//
// MASTER COPY: this file is TRACKED at native/ios/AddCardIntent.swift
// and INSTALLED (copied) into ios/App/App/ — which is gitignored, so
// without this master the code would exist only on Amber's disk.
// If you edit one, copy to the other (cp native/ios/AddCardIntent.swift
// ios/App/App/).
//
// Design: perform() never touches the deck. It appends to a pending
// queue in UserDefaults under Capacitor Preferences' namespace
// ("CapacitorStorage." prefix, verified against the plugin source),
// and the web layer ingests the queue at boot and on foreground via
// shortcutsInbox.ts — cards arrive with provenance, through the same
// store paths as every other card (covenant 3: the device owns the
// deck; VISION: "a card arriving with provenance").

import AppIntents
import Foundation

@available(iOS 16.0, *)
struct AddCardIntent: AppIntent {
    static var title: LocalizedStringResource = "Add Card"
    static var description = IntentDescription(
        "Adds a card to your One Job deck.")
    // The app takes the card in by itself (at once if it is open,
    // otherwise when it next opens); no need to launch it now.
    static var openAppWhenRun: Bool = false

    // capitalizationType: .sentences — fixed at the INPUT layer, not by
    // rewriting the string afterwards (Xian, 2026-09-17: Siri returned
    // "Buy Milk At The Store" because a field named Title invites title
    // case; his design default is sentence case). Post-processing would
    // have to lowercase words it cannot identify, which destroys "Call
    // Maria Lopez" — worse than the problem. Declaring the intent of the
    // field lets the system capitalize the way it already knows how, and
    // proper nouns survive because the dictation engine still knows they
    // are proper nouns.
    @Parameter(title: "Title", inputOptions: String.IntentInputOptions(capitalizationType: .sentences))
    var cardTitle: String

    @Parameter(title: "Description", inputOptions: String.IntentInputOptions(capitalizationType: .sentences))
    var cardDescription: String?

    @Parameter(title: "Sub-tasks", description: "Each becomes a card inside this card")
    var subtasks: [String]?

    static var parameterSummary: some ParameterSummary {
        Summary("Add \(\.$cardTitle) to One Job") {
            \.$cardDescription
            \.$subtasks
        }
    }

    func perform() async throws -> some IntentResult & ProvidesDialog {
        let key = "CapacitorStorage.oneJobPendingCards"
        let defaults = UserDefaults.standard

        var queue: [[String: Any]] = []
        if let raw = defaults.string(forKey: key),
           let data = raw.data(using: .utf8),
           let parsed = try? JSONSerialization.jsonObject(with: data) as? [[String: Any]] {
            queue = parsed
        }

        let trimmed = cardTitle.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else {
            // Mirrors the store's title invariant: a card needs a title.
            return .result(dialog: "One Job needs a title for the card.")
        }

        var entry: [String: Any] = [
            "title": trimmed,
            "receivedAt": ISO8601DateFormatter().string(from: Date()),
        ]
        if let d = cardDescription?.trimmingCharacters(in: .whitespacesAndNewlines), !d.isEmpty {
            entry["description"] = d
        }
        let subs = (subtasks ?? [])
            .map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }
            .filter { !$0.isEmpty }
        if !subs.isEmpty { entry["subtasks"] = subs }

        queue.append(entry)

        if let data = try? JSONSerialization.data(withJSONObject: queue),
           let raw = String(data: data, encoding: .utf8) {
            defaults.set(raw, forKey: key)
        }

        // Say the title back (2026-11-28 brief, Piper Morgan: a value
        // inferred for a write must be shown, or the write must say what
        // it did). Speech recognition infers the title, and nothing shows
        // it before the card is written, so the reply names it: a
        // mishearing is caught now, not later in the deck.
        let n = queue.count
        return .result(dialog: n == 1
            ? "Added “\(trimmed)” to your One Job deck."
            : "Added “\(trimmed)”. \(n) new cards are waiting for your deck.")
    }
}

@available(iOS 16.0, *)
struct OneJobShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(
            intent: AddCardIntent(),
            // NOTE: phrases may only interpolate AppEnum/AppEntity
            // parameters — a String param here fails the whole archive
            // at ExtractAppIntentsMetadata (learned 2026-09-12, build
            // 38's first archive attempt). Siri prompts for the title.
            phrases: [
                "Add a card to \(.applicationName)",
            ],
            shortTitle: "Add Card",
            systemImageName: "rectangle.stack.badge.plus"
        )
    }
}
