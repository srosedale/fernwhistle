import UIKit
import WebKit

/// Shows the game, which lives inside the app, and gives it what a web page lacks on an iPhone:
/// buzzing, the share sheet, copying, and a second copy of every save.
final class GameViewController: UIViewController, WKNavigationDelegate, WKScriptMessageHandlerWithReply {
    private var web: WKWebView!
    private var timer: Timer?
    private let home = URL(string: "fernwhistle://game/index.html")!

    /// iOS may clear a web view's storage when the phone is nearly full, so saves are also kept in a file.
    /// The file is part of the phone's own backup.
    private let copy: URL = {
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir.appendingPathComponent("saves.json")
    }()

    override func loadView() {
        let c = WKWebViewConfiguration()
        c.setURLSchemeHandler(GameFiles(), forURLScheme: "fernwhistle")
        c.mediaTypesRequiringUserActionForPlayback = []
        c.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "fern")
        c.userContentController.addUserScript(WKUserScript(source: startScript(), injectionTime: .atDocumentStart, forMainFrameOnly: true))
        web = WKWebView(frame: .zero, configuration: c)
        web.navigationDelegate = self
        web.isOpaque = false
        web.backgroundColor = UIColor(named: "Sky")
        web.scrollView.contentInsetAdjustmentBehavior = .never   // the page keeps clear of the clock by itself
        web.scrollView.bounces = false
        web.allowsLinkPreview = false
        view = web
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        web.load(URLRequest(url: home))
        timer = Timer.scheduledTimer(withTimeInterval: 60, repeats: true) { [weak self] _ in self?.keepCopy() }
        // the page can stay pushed up after typing
        NotificationCenter.default.addObserver(forName: UIResponder.keyboardDidHideNotification, object: nil, queue: .main) { [weak self] _ in
            self?.web.scrollView.setContentOffset(.zero, animated: false)
        }
    }

    override var preferredStatusBarStyle: UIStatusBarStyle { .darkContent }
    override var prefersHomeIndicatorAutoHidden: Bool { false }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .bottom }   // walking starts with a drag

    // MARK: saves

    private func startScript() -> String {
        var saved = (try? String(contentsOf: copy, encoding: .utf8)) ?? "null"
        #if DEBUG
        if let test = ProcessInfo.processInfo.environment["FERN_SAVES"] { saved = test }
        #endif
        return """
        (() => {
          const ask = (kind, value) => webkit.messageHandlers.fern.postMessage({ kind, value });
          window.fernApp = true;
          const saved = \(saved);
          if (saved && !localStorage.getItem('fernwhistle-players')) for (const k in saved) localStorage.setItem(k, saved[k]);
          const give = (name, value) => Object.defineProperty(navigator, name, { value, configurable: true });
          give('vibrate', p => { ask('buzz', Array.isArray(p) ? Math.max(...p) : +p || 0); return true });
          give('share', async o => { if (!await ask('share', String(o.text || ''))) throw new DOMException('Cancelled', 'AbortError') });
          give('clipboard', { writeText: async t => { await ask('copy', String(t)) } });
        })();
        """
    }

    func keepCopy() {
        guard web != nil else { return }
        let task = UIApplication.shared.beginBackgroundTask()
        let script = "localStorage.getItem('fernwhistle-players')?JSON.stringify(Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('fernwhistle')).map(k=>[k,localStorage.getItem(k)]))):null"
        web.evaluateJavaScript(script) { [copy] result, _ in
            if let text = result as? String { try? text.write(to: copy, atomically: true, encoding: .utf8) }
            UIApplication.shared.endBackgroundTask(task)
        }
    }

    // MARK: what the game asks for

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
        let body = message.body as? [String: Any]
        switch body?["kind"] as? String {
        case "buzz":
            let ms = (body?["value"] as? NSNumber)?.doubleValue ?? 0
            if ms > 0 { UIImpactFeedbackGenerator(style: ms < 20 ? .light : ms < 50 ? .medium : .heavy).impactOccurred() }
            replyHandler(true, nil)
        case "copy":
            UIPasteboard.general.string = body?["value"] as? String
            replyHandler(true, nil)
        case "share":
            let sheet = UIActivityViewController(activityItems: [body?["value"] as? String ?? ""], applicationActivities: nil)
            sheet.completionWithItemsHandler = { _, done, _, _ in replyHandler(done, nil) }
            sheet.popoverPresentationController?.sourceView = view
            sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.maxY - 40, width: 1, height: 1)
            present(sheet, animated: true)
        default:
            replyHandler(nil, "unknown request")
        }
    }

    // MARK: pages

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url, url.scheme != "fernwhistle" else { return decisionHandler(.allow) }
        if url.scheme == "https" { UIApplication.shared.open(url) }
        decisionHandler(.cancel)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.load(URLRequest(url: home)) }
}
