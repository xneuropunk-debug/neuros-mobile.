import SwiftUI

private enum NeurosPalette {
    static let background = Color(red: 0.025, green: 0.035, blue: 0.075)
    static let panel = Color(red: 0.075, green: 0.095, blue: 0.16)
    static let violet = Color(red: 0.53, green: 0.39, blue: 1.0)
    static let cyan = Color(red: 0.24, green: 0.82, blue: 0.96)
    static let muted = Color.white.opacity(0.58)
}

struct ContentView: View {
    @State private var selectedTab = 0
    @State private var showingChat = false

    private let modules: [NeurosModule] = [
        .init(title: "Studio", subtitle: "Creator & Streaming", symbol: "video"),
        .init(title: "Kamera", subtitle: "Capture & Medien", symbol: "camera"),
        .init(title: "Dateien", subtitle: "Dein Workspace", symbol: "folder"),
        .init(title: "Verbindungen", subtitle: "Apps & Dienste", symbol: "point.3.connected.trianglepath.dotted"),
        .init(title: "Automationen", subtitle: "Deine Abläufe", symbol: "arrow.triangle.2.circlepath"),
        .init(title: "System", subtitle: "Status & Kontrolle", symbol: "slider.horizontal.3")
    ]

    var body: some View {
        ZStack {
            NeurosPalette.background.ignoresSafeArea()
            ScrollView(showsIndicators: false) {
                VStack(alignment: .leading, spacing: 26) {
                    header
                    corePanel
                    quickActions
                    moduleGrid
                    footer
                }
                .padding(.horizontal, 20)
                .padding(.top, 14)
                .padding(.bottom, 30)
            }
        }
        .tint(NeurosPalette.cyan)
        .sheet(isPresented: $showingChat) { NeurosChatView() }
    }

    private var header: some View {
        HStack {
            VStack(alignment: .leading, spacing: 4) {
                Text("NEUROS").font(.system(size: 28, weight: .black, design: .rounded)).tracking(3)
                Text("PERSONAL COMMAND CENTER").font(.system(size: 9, weight: .semibold, design: .monospaced)).tracking(2).foregroundStyle(NeurosPalette.muted)
            }
            Spacer()
            Image(systemName: "waveform.path").font(.title2.weight(.semibold))
                .foregroundStyle(NeurosPalette.cyan)
                .padding(12)
                .background(NeurosPalette.panel, in: Circle())
        }
    }

    private var corePanel: some View {
        VStack(spacing: 16) {
            ZStack {
                Circle().stroke(NeurosPalette.violet.opacity(0.18), lineWidth: 1).frame(width: 174, height: 174)
                Circle().stroke(NeurosPalette.cyan.opacity(0.22), lineWidth: 1).frame(width: 140, height: 140)
                Circle().fill(RadialGradient(colors: [NeurosPalette.violet.opacity(0.55), NeurosPalette.cyan.opacity(0.18), .clear], center: .center, startRadius: 4, endRadius: 78)).frame(width: 150, height: 150).blur(radius: 8)
                Image(systemName: "sparkle").font(.system(size: 48, weight: .light)).foregroundStyle(.white)
            }
            Text("Dein System. Deine Stimme.").font(.system(size: 20, weight: .semibold, design: .rounded))
            Text("NEUROS CORE · BEREIT FÜR DEN NÄCHSTEN SCHRITT").font(.system(size: 9, weight: .medium, design: .monospaced)).tracking(1).foregroundStyle(NeurosPalette.muted).multilineTextAlignment(.center)
            HStack(spacing: 10) {
                Image(systemName: "mic.fill")
                Text("Sprachassistent vorbereiten")
            }
            .font(.system(size: 14, weight: .semibold))
            .foregroundStyle(.white)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 15)
            .background(LinearGradient(colors: [NeurosPalette.violet, Color(red: 0.31, green: 0.36, blue: 0.86)], startPoint: .leading, endPoint: .trailing), in: RoundedRectangle(cornerRadius: 16))
            .accessibilityHint("Sprachfunktion wird in einem späteren Ausbauschritt verbunden")
        }
        .padding(22)
        .frame(maxWidth: .infinity)
        .background(NeurosPalette.panel.opacity(0.85), in: RoundedRectangle(cornerRadius: 28))
        .overlay(RoundedRectangle(cornerRadius: 28).stroke(.white.opacity(0.08), lineWidth: 1))
    }

    private var quickActions: some View {
        HStack(spacing: 12) {
            Button { showingChat = true } label: {\n                VStack(spacing: 9) {\n                    Image(systemName: "bubble.left.and.bubble.right.fill").font(.title3)\n                    Text("Chat").font(.system(size: 12, weight: .medium))\n                }\n                .foregroundStyle(.white)\n                .frame(maxWidth: .infinity)\n                .padding(.vertical, 17)\n                .background(NeurosPalette.panel, in: RoundedRectangle(cornerRadius: 18))\n            }.buttonStyle(.plain)
            quickAction("Suchen", symbol: "magnifyingglass")
            quickAction("Erstellen", symbol: "plus")
        }
    }

    private func quickAction(_ title: String, symbol: String) -> some View {
        Button {} label: {
            VStack(spacing: 9) {
                Image(systemName: symbol).font(.title3)
                Text(title).font(.system(size: 12, weight: .medium))
            }
            .foregroundStyle(.white)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 17)
            .background(NeurosPalette.panel, in: RoundedRectangle(cornerRadius: 18))
        }
        .buttonStyle(.plain)
    }

    private var moduleGrid: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                Text("DEINE MODULE").font(.system(size: 11, weight: .bold, design: .monospaced)).tracking(2).foregroundStyle(NeurosPalette.muted)
                Spacer()
                Text("ALLE").font(.system(size: 10, weight: .bold, design: .monospaced)).foregroundStyle(NeurosPalette.cyan)
            }
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 12) {
                ForEach(modules) { module in
                    Button {} label: {
                        VStack(alignment: .leading, spacing: 12) {
                            Image(systemName: module.symbol).font(.title2).foregroundStyle(NeurosPalette.cyan)
                            VStack(alignment: .leading, spacing: 4) {
                                Text(module.title).font(.system(size: 15, weight: .semibold))
                                Text(module.subtitle).font(.system(size: 10)).foregroundStyle(NeurosPalette.muted)
                            }
                        }
                        .frame(maxWidth: .infinity, minHeight: 104, alignment: .leading)
                        .padding(15)
                        .background(NeurosPalette.panel, in: RoundedRectangle(cornerRadius: 18))
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }

    private var footer: some View {
        HStack {
            Circle().fill(NeurosPalette.cyan).frame(width: 7, height: 7)
            Text("NATIVE FOUNDATION · BUILD 0.1").font(.system(size: 9, weight: .medium, design: .monospaced)).tracking(1).foregroundStyle(NeurosPalette.muted)
            Spacer()
            Text("iOS").font(.system(size: 9, weight: .bold, design: .monospaced)).foregroundStyle(NeurosPalette.muted)
        }
        .padding(.top, 4)
    }
}

private struct NeurosModule: Identifiable {
    let id = UUID()
    let title: String
    let subtitle: String
    let symbol: String
}
