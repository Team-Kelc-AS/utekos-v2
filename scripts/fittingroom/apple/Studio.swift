import SwiftUI
import WebKit
import RealityKit

@main
struct StudioApp: App {
    var body: some SwiftUI.Scene { WindowGroup { Room() } }
}

// Only serve the bundled fitting room. Do not expose any other app resources.
final class Resources: NSObject, WKURLSchemeHandler {
    func webView(_ webView: WKWebView, start task: any WKURLSchemeTask) {
        guard let url = task.request.url, url.host == "room",
              let root = Bundle.main.resourceURL?.appending(path: "web") else {
            task.didFailWithError(URLError(.badURL)); return
        }
        let file = root.appending(path: url.path).standardizedFileURL
        guard file.path.hasPrefix(root.path + "/") else { task.didFailWithError(URLError(.noPermissionsToReadFile)); return }
        do {
            let data = try Data(contentsOf: file, options: .mappedIfSafe)
            let types = ["html":"text/html","js":"text/javascript","jpg":"image/jpeg","webp":"image/webp","glb":"model/gltf-binary"]
            task.didReceive(URLResponse(url: url, mimeType: types[file.pathExtension] ?? "application/octet-stream", expectedContentLength: data.count, textEncodingName:nil))
            task.didReceive(data)
            task.didFinish()
        } catch { task.didFailWithError(error) }
    }
    func webView(_ webView: WKWebView, stop task: any WKURLSchemeTask) {}
}

@MainActor @Observable
final class Session: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
    var showScene = ProcessInfo.processInfo.arguments.contains("-example")
    var ready = false
    var showActions = true
    var failure: String?
    weak var web: WKWebView?
    func press(_ id: String) {
        web?.callAsyncJavaScript("document.getElementById(id).click()", arguments: ["id": id], in: nil, in: .page) { [weak self] result in
            if case .failure(let error) = result { self?.failure = error.localizedDescription }
        }
    }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame else { return }
        switch message.body as? String {
        case "example": showScene = true
        case "cover": showActions = false
        case "ready": ready = true; showActions = true
        default: break
        }
    }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { failure = error.localizedDescription }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { failure = error.localizedDescription }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard let url = action.request.url else { return .cancel }
        if url.scheme == "utekos" && url.host == "room" { return .allow }
        if action.navigationType == .linkActivated && url.scheme == "https" && url.host == "utekos.no" {
            await UIApplication.shared.open(url)
        }
        return .cancel
    }
}

struct Engine: UIViewRepresentable {
    let session: Session
    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(Resources(), forURLScheme: "utekos")
        config.websiteDataStore = .nonPersistent()
        config.userContentController.add(session, name: "studio")
        let web = WKWebView(frame: .zero, configuration: config)
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.navigationDelegate = session
        session.web = web
        web.load(URLRequest(url: URL(string:"utekos://room/studio/index.html")!))
        return web
    }
    func updateUIView(_ view: WKWebView, context: Context) {}
}

struct Room: View {
    @State private var session = Session()
    var body: some View {
        ZStack(alignment: .top) {
            Engine(session: session).ignoresSafeArea()
            if session.ready && session.showActions {
                GlassEffectContainer(spacing: 12) {
                    HStack {
                        Button("Eksempel i RealityKit", systemImage: "cube") { session.showScene = true }.buttonBorderShape(.circle)
                        Spacer()
                        Menu("Valg", systemImage: "ellipsis") {
                            Button("Min figur",systemImage:"person.crop.circle") { session.press("customize") }
                            Button("Se passform",systemImage:"ruler") { session.press("fit") }
                            Button("Visningsvalg",systemImage:"slider.horizontal.3") { session.press("more") }
                            Button("Tilbakestill visning",systemImage:"arrow.counterclockwise") { session.press("home") }
                        }
                    }.labelStyle(.iconOnly).buttonStyle(.glass).buttonBorderShape(.circle).controlSize(.large)
                }.padding(.horizontal,16).padding(.top,6)
            }
            if let failure = session.failure {
                ContentUnavailableView("Kunne ikke åpne prøverommet", systemImage:"exclamationmark.triangle", description:Text(failure))
            }
        }
        .preferredColorScheme(.light)
        .fullScreenCover(isPresented:$session.showScene) { Example() }
    }
}

struct Example: View {
    @Environment(\.dismiss) private var dismiss
    @State private var failure: String?
    @State private var yaw: Float = 0
    @State private var start: Float = 0
    @State private var loaded = false
    var body: some View {
        ZStack {
            Color(red:0.90,green:0.86,blue:0.80).ignoresSafeArea()
            RealityView { content in
                content.camera = .virtual
                do {
                    guard let file = Bundle.main.url(forResource:"Studio",withExtension:"reality") else { throw URLError(.fileDoesNotExist) }
                    let model = try await Entity(contentsOf: file, withName:"Scene")
                    let pivot = Entity()
                    pivot.name = "Visning"
                    pivot.addChild(model)
                    let bounds = model.visualBounds(relativeTo: pivot)
                    guard bounds.extents.y > 0.1 else { throw URLError(.cannotDecodeContentData) }
                    // World coordinates are metres measured up from the soles.
                    // Aim the camera at the torso and leave the root anchor intact.
                    let texture = try await TextureResource(named: "fjord.jpg")
                    var wall = UnlitMaterial()
                    wall.color = .init(texture: .init(texture))
                    let plane = ModelEntity(mesh: .generatePlane(width:1.90,height:3.00), materials:[wall])
                    plane.position = [0,0.85,-0.52]
                    content.add(plane)
                    content.add(pivot)
                    let camera = PerspectiveCamera()
                    camera.camera.fieldOfViewInDegrees = 34
                    camera.position = [0,0.85,4.10]
                    content.add(camera)
                    loaded = true
                } catch { failure=error.localizedDescription }
            } update: { content in
                content.entities.first(where: {$0.name=="Visning"})?.orientation = simd_quatf(angle:yaw,axis:[0,1,0])
            }
            .overlay {
                // The virtual camera faces horizontally at 0.85 m. Match
                // the floor contact to the projected origin of the model.
                if loaded {
                    GeometryReader { frame in
                        let ppm = frame.size.height / (2 * 4.10 * tan(17 * CGFloat.pi / 180))
                        Ellipse().fill(.black.opacity(0.27))
                            .frame(width: 0.51 * ppm, height: 0.042 * ppm)
                            .blur(radius: 0.018 * ppm)
                            .position(x:frame.size.width * 0.5, y:frame.size.height * 0.5 + 0.85 * ppm)
                    }.allowsHitTesting(false)
                }
            }
            .gesture(DragGesture().onChanged { yaw = start + Float($0.translation.width)*0.013 }.onEnded { _ in start=yaw })
            if let failure {
                ContentUnavailableView("Scenen er utilgjengelig",systemImage:"cube",description:Text(failure))
            } else if !loaded { ProgressView("Henter eksempel …") }
            VStack {
                HStack {
                    Button("Lukk", systemImage:"xmark"){dismiss()}.labelStyle(.iconOnly)
                    Spacer()
                    Button("Nullstill",systemImage:"arrow.counterclockwise"){start=0; yaw=start}
                }.buttonStyle(.glass).controlSize(.large)
                Spacer()
                VStack(spacing:5){
                    Text("TechDown™ · Parkas").font(.headline)
                    Text("Eksempel · 168 cm · Middels").font(.subheadline)
                    Text("Dra for å snu").font(.caption).foregroundStyle(.secondary)
                }.padding(.vertical,15).frame(maxWidth:.infinity).glassEffect(.regular,in:.rect(cornerRadius:26))
            }.padding(.horizontal,16)
        }
    }
}
