import SwiftUI

struct NeurosChatView: View {
    @Environment(\.dismiss) private var dismiss
    @State private var draft = ""
    @State private var messages: [ChatMessage] = [
        ChatMessage(text: "Ich bin NEUROS. Schreib mir, wobei ich dir helfen kann.", isUser: false)
    ]
    @State private var isSending = false
    @State private var errorText: String?

    var body: some View {
        NavigationStack {
            ZStack {
                Color(red: 0.025, green: 0.035, blue: 0.075).ignoresSafeArea()
                VStack(spacing: 0) {
                    ScrollViewReader { proxy in
                        ScrollView {
                            LazyVStack(spacing: 14) {
                                ForEach(messages) { item in
                                    messageBubble(item).id(item.id)
                                }
                                if isSending {
                                    HStack {
                                        ProgressView().tint(.cyan)
                                        Text("NEUROS denkt nach …").font(.footnote).foregroundStyle(.white.opacity(0.65))
                                        Spacer()
                                    }.padding(.horizontal)
                                }
                            }.padding(.vertical, 18)
                        }
                        .onChange(of: messages.count) { _, _ in
                            if let last = messages.last { proxy.scrollTo(last.id, anchor: .bottom) }
                        }
                    }

                    if let errorText {
                        Text(errorText).font(.caption).foregroundStyle(.orange).padding(.horizontal).padding(.bottom, 8)
                    }

                    HStack(alignment: .bottom, spacing: 10) {
                        TextField("Nachricht an NEUROS …", text: $draft, axis: .vertical)
                            .lineLimit(1...5)
                            .padding(12)
                            .background(Color.white.opacity(0.08), in: RoundedRectangle(cornerRadius: 16))
                            .foregroundStyle(.white)
                        Button(action: send) {
                            Image(systemName: "arrow.up")
                                .font(.system(size: 16, weight: .bold))
                                .foregroundStyle(.white)
                                .frame(width: 44, height: 44)
                                .background(Color(red: 0.48, green: 0.36, blue: 0.95), in: Circle())
                        }
                        .disabled(draft.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || isSending)
                    }
                    .padding()
                    .background(Color.black.opacity(0.18))
                }
            }
            .navigationTitle("NEUROS CORE")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Fertig") { dismiss() }.foregroundStyle(.cyan)
                }
            }
        }
        .preferredColorScheme(.dark)
    }

    private func messageBubble(_ item: ChatMessage) -> some View {
        HStack {
            if item.isUser { Spacer(minLength: 44) }
            Text(item.text)
                .font(.body)
                .foregroundStyle(.white)
                .padding(13)
                .background(item.isUser ? Color(red: 0.30, green: 0.27, blue: 0.66) : Color.white.opacity(0.09), in: RoundedRectangle(cornerRadius: 18))
            if !item.isUser { Spacer(minLength: 44) }
        }.padding(.horizontal)
    }

    private func send() {
        let text = draft.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty, !isSending else { return }
        draft = ""
        errorText = nil
        messages.append(ChatMessage(text: text, isUser: true))
        isSending = true

        Task {
            do {
                let reply = try await NeurosAPI.shared.send(message: text)
                messages.append(ChatMessage(text: reply, isUser: false))
            } catch {
                errorText = error.localizedDescription
            }
            isSending = false
        }
    }
}

private struct ChatMessage: Identifiable {
    let id = UUID()
    let text: String
    let isUser: Bool
}
