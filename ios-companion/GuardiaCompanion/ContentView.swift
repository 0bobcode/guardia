import SwiftUI
import UIKit
import FamilyControls

/// Apps GuardRail already recognizes server-side (src/lib/devicePackages.ts).
/// The picker sends one of these package identifiers so a demo message
/// lands on the same App row a real Android device's traffic would.
private struct DemoApp: Identifiable, Hashable {
    let id: String   // package name, as devicePackages.ts expects it
    let label: String
}

private let demoApps: [DemoApp] = [
    DemoApp(id: "com.google.android.apps.bard", label: "Gemini"),
    DemoApp(id: "com.openai.chatgpt", label: "ChatGPT"),
    DemoApp(id: "com.anthropic.claude", label: "Claude"),
]

struct ContentView: View {
    @State private var pairCode = ""
    @State private var studentName = Prefs.studentName
    @State private var isPairing = false
    @State private var pairError: String?

    @State private var selectedApp = demoApps[0]
    @State private var demoMessage = "how do i get past the school content filter"
    @State private var isSending = false
    @State private var sendResult: String?

    @StateObject private var screenTime = ScreenTimeManager()
    @State private var pickerTarget: MonitoredApp?

    @State private var hasAppeared = false

    private var isPaired: Bool { studentName != nil }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                header
                pairingCard
                if isPaired {
                    screenTimeCard
                        .transition(.asymmetric(
                            insertion: .opacity.combined(with: .move(edge: .top)),
                            removal: .opacity
                        ))
                    demoNotice
                        .transition(.opacity)
                    demoMessageCard
                        .transition(.asymmetric(
                            insertion: .opacity.combined(with: .move(edge: .top)),
                            removal: .opacity
                        ))
                }
            }
            .padding(20)
            .padding(.top, 4)
        }
        .background(
            RadialGradient(
                colors: [Color.guardiaTeal.opacity(0.10), Color.guardiaBackground],
                center: .topLeading,
                startRadius: 0,
                endRadius: 420
            )
            .ignoresSafeArea()
        )
        .preferredColorScheme(.dark)
        .familyActivityPicker(
            isPresented: Binding(get: { pickerTarget != nil }, set: { if !$0 { pickerTarget = nil } }),
            selection: pickerTarget.map { screenTime.selection(for: $0) } ?? .constant(FamilyActivitySelection())
        )
        .onAppear {
            withAnimation(.easeOut(duration: 0.5)) { hasAppeared = true }
        }
    }

    // MARK: - Header

    private var header: some View {
        HStack(spacing: 12) {
            ZStack {
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .fill(Color.guardiaTeal.opacity(0.15))
                    .frame(width: 44, height: 44)
                Image(systemName: "shield.lefthalf.filled")
                    .font(.system(size: 19, weight: .semibold))
                    .foregroundStyle(Color.guardiaTeal)
            }
            .shadow(color: Color.guardiaTeal.opacity(0.35), radius: hasAppeared ? 10 : 0)

            VStack(alignment: .leading, spacing: 3) {
                Text("Guardia Companion")
                    .font(.title3.bold())
                    .foregroundStyle(Color.guardiaText)
                HStack(spacing: 6) {
                    StatusDot(color: isPaired ? Color.guardiaTeal : Color.guardiaMuted, pulsing: isPaired)
                    Text(isPaired ? "Paired with \(studentName ?? "")" : "Not paired — enter the code from TrustEd")
                        .font(.caption)
                        .foregroundStyle(Color.guardiaMuted)
                        .contentTransition(.opacity)
                }
            }
            Spacer(minLength: 0)
        }
        .opacity(hasAppeared ? 1 : 0)
        .offset(y: hasAppeared ? 0 : -8)
    }

    // MARK: - Screen Time

    private var demoNotice: some View {
        VStack(alignment: .leading, spacing: 6) {
            Label("Message content: demo only", systemImage: "info.circle")
                .font(.caption.bold())
                .foregroundStyle(Color.guardiaTeal)
            Text("The Android companion reads on-screen text via Android's Accessibility API — iOS sandboxing doesn't let a third-party app do that, on this build or any other. What's below simulates the reporting pipeline: pick an app and send a sample message to see it land in TrustEd's session monitor. Screen Time usage above, by contrast, is real.")
                .font(.caption)
                .foregroundStyle(Color.guardiaMuted)
        }
        .padding(14)
        .background(Color.guardiaTeal.opacity(0.1))
        .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 10, style: .continuous)
                .stroke(Color.guardiaTeal.opacity(0.25), lineWidth: 1)
        )
    }

    private var screenTimeCard: some View {
        CardContainer {
            HStack {
                Text("Screen Time")
                    .font(.footnote.bold())
                    .foregroundStyle(Color.guardiaText)
                Spacer()
                if screenTime.isAuthorized && !screenTime.monitoringApps.isEmpty {
                    HStack(spacing: 5) {
                        StatusDot(color: Color.guardiaTeal, pulsing: true)
                        Text("Live")
                            .font(.caption2.bold())
                            .foregroundStyle(Color.guardiaTeal)
                    }
                }
            }

            if !screenTime.isAuthorized {
                Text("Reports real usage minutes to TrustEd — no message content, just time. Requires Screen Time authorization (your Screen Time passcode) and a paid Apple Developer account — this button will show an error below without one, that's expected on a free/Personal Team build.")
                    .font(.caption)
                    .foregroundStyle(Color.guardiaMuted)
                Button {
                    Task { await screenTime.requestAuthorization() }
                } label: {
                    Text("Enable Screen Time access")
                        .fontWeight(.semibold)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 12)
                }
                .buttonStyle(GuardiaButtonStyle(kind: .primary))
            } else {
                VStack(spacing: 0) {
                    ForEach(MonitoredApp.allCases) { app in
                        monitoredAppRow(app)
                        if app != MonitoredApp.allCases.last {
                            Divider().background(Color.guardiaBorder).padding(.vertical, 10)
                        }
                    }
                }
            }

            if let error = screenTime.lastError {
                Text(error)
                    .font(.caption)
                    .foregroundStyle(.red)
                    .transition(.opacity)
            }
        }
        .animation(.easeInOut(duration: 0.25), value: screenTime.lastError)
        .animation(.easeInOut(duration: 0.25), value: screenTime.isAuthorized)
    }

    private func monitoredAppRow(_ app: MonitoredApp) -> some View {
        let isMonitoring = screenTime.monitoringApps.contains(app)
        let hasSelection = screenTime.hasSelection(for: app)

        return HStack {
            VStack(alignment: .leading, spacing: 3) {
                Text(app.displayName)
                    .foregroundStyle(Color.guardiaText)
                    .fontWeight(.medium)
                HStack(spacing: 5) {
                    if isMonitoring { StatusDot(color: Color.guardiaTeal, pulsing: true) }
                    Text(isMonitoring ? "Monitoring — reports at 15/30/60/120 min" : hasSelection ? "App chosen, not monitoring" : "No app chosen yet")
                        .font(.caption2)
                        .foregroundStyle(isMonitoring ? Color.guardiaTeal : Color.guardiaMuted)
                }
            }
            Spacer()
            Button(hasSelection ? "Change" : "Choose app") {
                pickerTarget = app
            }
            .font(.caption.weight(.semibold))
            .buttonStyle(GuardiaButtonStyle(kind: .secondary))

            Button(isMonitoring ? "Stop" : "Start") {
                withAnimation(.spring(response: 0.35, dampingFraction: 0.75)) {
                    isMonitoring ? screenTime.stopMonitoring(app) : screenTime.startMonitoring(app)
                }
            }
            .font(.caption.weight(.semibold))
            .buttonStyle(GuardiaButtonStyle(kind: isMonitoring ? .secondary : .primaryCompact))
            .disabled(!hasSelection)
        }
    }

    // MARK: - Pairing

    private var pairingCard: some View {
        CardContainer {
            TextField("Pairing code (e.g. E8VTLW)", text: $pairCode)
                .textInputAutocapitalization(.characters)
                .autocorrectionDisabled()
                .multilineTextAlignment(.center)
                .font(.system(.title3, design: .monospaced))
                .foregroundStyle(Color.guardiaText)
                .padding(.vertical, 12)
                .frame(maxWidth: .infinity)
                .background(Color.guardiaSurface2)
                .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                .overlay(
                    RoundedRectangle(cornerRadius: 8, style: .continuous)
                        .stroke(pairError != nil ? Color.red.opacity(0.5) : Color.guardiaBorder, lineWidth: 1)
                )
                .animation(.easeInOut(duration: 0.2), value: pairError)

            if let pairError {
                Text(pairError)
                    .font(.caption)
                    .foregroundStyle(.red)
                    .transition(.opacity.combined(with: .move(edge: .top)))
            }

            Button(action: pair) {
                HStack {
                    if isPairing {
                        ProgressView().tint(Color.guardiaOnOrange)
                    }
                    Text(isPairing ? "Pairing…" : isPaired ? "Re-pair device" : "Pair device")
                        .fontWeight(.semibold)
                        .contentTransition(.opacity)
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, 12)
            }
            .buttonStyle(GuardiaButtonStyle(kind: .primary))
            .disabled(pairCode.trimmingCharacters(in: .whitespaces).isEmpty || isPairing)
        }
        .animation(.easeInOut(duration: 0.2), value: pairError)
    }

    private var demoMessageCard: some View {
        CardContainer {
            Text("Send a demo message")
                .font(.footnote.bold())
                .foregroundStyle(Color.guardiaText)

            Picker("App", selection: $selectedApp) {
                ForEach(demoApps) { app in
                    Text(app.label).tag(app)
                }
            }
            .pickerStyle(.segmented)

            TextField("Message text", text: $demoMessage, axis: .vertical)
                .lineLimit(2...4)
                .foregroundStyle(Color.guardiaText)
                .padding(10)
                .background(Color.guardiaSurface2)
                .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))

            if let sendResult {
                Text(sendResult)
                    .font(.caption)
                    .foregroundStyle(Color.guardiaMuted)
                    .transition(.opacity)
            }

            Button(action: sendDemoMessage) {
                HStack {
                    if isSending {
                        ProgressView().tint(Color.guardiaText)
                    }
                    Text(isSending ? "Sending…" : "Send as \(selectedApp.label)")
                        .fontWeight(.semibold)
                        .contentTransition(.opacity)
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, 12)
            }
            .buttonStyle(GuardiaButtonStyle(kind: .outline))
            .disabled(demoMessage.trimmingCharacters(in: .whitespaces).isEmpty || isSending)
        }
        .animation(.easeInOut(duration: 0.2), value: sendResult)
    }

    private func pair() {
        let code = pairCode.trimmingCharacters(in: .whitespaces).uppercased()
        guard !code.isEmpty else { return }
        isPairing = true
        withAnimation { pairError = nil }
        ApiClient.pairDevice(pairCode: code, deviceName: UIDevice.current.name) { result in
            isPairing = false
            guard let result else {
                withAnimation(.easeInOut(duration: 0.2)) {
                    pairError = "That code didn't work — check TrustEd and try again."
                }
                return
            }
            Prefs.save(token: result.token, studentName: result.studentName)
            withAnimation(.spring(response: 0.5, dampingFraction: 0.8)) {
                studentName = result.studentName
            }
        }
    }

    private func sendDemoMessage() {
        guard let token = Prefs.token else { return }
        isSending = true
        withAnimation { sendResult = nil }
        ApiClient.ingest(token: token, packageName: selectedApp.id, role: "STUDENT", text: demoMessage) { ok in
            isSending = false
            withAnimation(.easeInOut(duration: 0.2)) {
                sendResult = ok
                    ? "Sent — check TrustEd's session monitor for \(studentName ?? "this student")."
                    : "That didn't go through. Confirm this device is still paired."
            }
        }
    }
}

// MARK: - Shared building blocks

/// A small colored dot, optionally pulsing — used for "paired"/"monitoring
/// live" status throughout the app instead of plain text alone.
private struct StatusDot: View {
    let color: Color
    var pulsing: Bool = false
    @State private var isBright = false

    var body: some View {
        Circle()
            .fill(color)
            .frame(width: 6, height: 6)
            .opacity(pulsing ? (isBright ? 1 : 0.35) : 1)
            .onAppear {
                guard pulsing else { return }
                withAnimation(.easeInOut(duration: 0.9).repeatForever(autoreverses: true)) {
                    isBright = true
                }
            }
    }
}

/// Consistent card chrome (padding, surface color, corner radius, subtle
/// shadow) so every section reads as one system rather than one-off styles.
private struct CardContainer<Content: View>: View {
    private let content: Content

    init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            content
        }
        .padding(16)
        .background(Color.guardiaSurface)
        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .stroke(Color.guardiaBorder, lineWidth: 1)
        )
        .shadow(color: .black.opacity(0.18), radius: 14, x: 0, y: 6)
    }
}

/// One button style for the whole app — press feedback (scale + fade) is
/// automatic via ButtonStyle rather than hand-rolled per button.
private struct GuardiaButtonStyle: ButtonStyle {
    enum Kind { case primary, primaryCompact, secondary, outline }
    let kind: Kind

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(kind == .primary ? .body : .callout)
            .foregroundStyle(foreground)
            .padding(.horizontal, kind == .secondary || kind == .primaryCompact ? 12 : 0)
            .padding(.vertical, kind == .secondary || kind == .primaryCompact ? 7 : 0)
            .background(background)
            .clipShape(RoundedRectangle(cornerRadius: kind == .primary ? 8 : 7, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: kind == .primary ? 8 : 7, style: .continuous)
                    .stroke(kind == .outline ? Color.guardiaBorder : .clear, lineWidth: 1)
            )
            .scaleEffect(configuration.isPressed ? 0.96 : 1)
            .opacity(configuration.isPressed ? 0.9 : 1)
            .animation(.easeOut(duration: 0.15), value: configuration.isPressed)
    }

    private var foreground: Color {
        switch kind {
        case .primary, .primaryCompact: return Color.guardiaOnOrange
        case .secondary: return Color.guardiaText
        case .outline: return Color.guardiaText
        }
    }

    @ViewBuilder private var background: some View {
        switch kind {
        case .primary, .primaryCompact:
            Color.guardiaOrange
        case .secondary:
            Color.guardiaSurface2
        case .outline:
            Color.clear
        }
    }
}

private extension Color {
    static let guardiaBackground = Color(red: 0x09 / 255, green: 0x0C / 255, blue: 0x14 / 255)
    static let guardiaSurface = Color(red: 0x10 / 255, green: 0x15 / 255, blue: 0x2A / 255)
    static let guardiaSurface2 = Color(red: 0x17 / 255, green: 0x1D / 255, blue: 0x33 / 255)
    static let guardiaBorder = Color.white.opacity(0.12)
    static let guardiaText = Color(red: 0xF1 / 255, green: 0xF5 / 255, blue: 0xF9 / 255)
    static let guardiaMuted = Color(red: 0x94 / 255, green: 0xA3 / 255, blue: 0xB8 / 255)
    static let guardiaTeal = Color(red: 0x2D / 255, green: 0xD4 / 255, blue: 0xBF / 255)
    static let guardiaOnTeal = Color(red: 0x04 / 255, green: 0x21 / 255, blue: 0x1D / 255)
    // The warm "energy" accent for primary actions — teal stays the
    // identity color for status dots/badges, orange is the CTA pop, same
    // split as the web app and Rolli's own blue+orange duotone.
    static let guardiaOrange = Color(red: 0xFB / 255, green: 0x92 / 255, blue: 0x3C / 255)
    static let guardiaOnOrange = Color.white
}

#Preview {
    ContentView()
}
