import Foundation

struct NeurosChatRequest: Encodable {
    let message: String
}

struct NeurosChatResponse: Decodable {
    let reply: String
    let model: String?
}

enum NeurosAPIError: LocalizedError {
    case invalidResponse
    case server(String)

    var errorDescription: String? {
        switch self {
        case .invalidResponse:
            return "Der Server hat eine unerwartete Antwort gesendet."
        case .server(let message):
            return message
        }
    }
}

final class NeurosAPI {
    static let shared = NeurosAPI()
    private let baseURL = URL(string: "https://neuros-core.onrender.com")!

    private init() {}

    func send(message: String) async throws -> String {
        var request = URLRequest(url: baseURL.appendingPathComponent("api/chat"))
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.timeoutInterval = 50
        request.httpBody = try JSONEncoder().encode(NeurosChatRequest(message: message))

        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse else {
            throw NeurosAPIError.invalidResponse
        }

        guard (200...299).contains(http.statusCode) else {
            let payload = try? JSONDecoder().decode(ServerError.self, from: data)
            throw NeurosAPIError.server(payload?.error ?? "NEUROS CORE ist gerade nicht erreichbar (HTTP \(http.statusCode)).")
        }

        return try JSONDecoder().decode(NeurosChatResponse.self, from: data).reply
    }

    private struct ServerError: Decodable {
        let error: String?
    }
}
