export function RightRail() {
  return (
    <aside className="w-80 bg-surface border-l border-border p-6 overflow-y-auto fixed right-0 top-0 h-screen">
      {/* User Badge */}
      <div className="bg-surface-light border border-border rounded-lg p-4 mb-6">
        <div className="flex items-center space-x-3 mb-4">
          <img src="/placeholder.svg?height=48&width=48" alt="You" className="w-12 h-12 rounded-full" />
          <div>
            <p className="font-semibold text-foreground">Your Profile</p>
            <p className="text-xs text-foreground-muted">@yourusername</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center text-sm border-t border-border pt-3">
          <div>
            <p className="font-semibold text-foreground">0</p>
            <p className="text-xs text-foreground-muted">Posts</p>
          </div>
          <div>
            <p className="font-semibold text-foreground">0</p>
            <p className="text-xs text-foreground-muted">Followers</p>
          </div>
          <div>
            <p className="font-semibold text-foreground">0</p>
            <p className="text-xs text-foreground-muted">Following</p>
          </div>
        </div>
      </div>

      {/* Suggested Follows */}
      <div>
        <h3 className="font-semibold text-foreground mb-4">Suggested For You</h3>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <img
                  src={`/placeholder.svg?height=32&width=32&query=user+avatar`}
                  alt="User"
                  className="w-8 h-8 rounded-full"
                />
                <div>
                  <p className="text-sm font-semibold text-foreground">User {i}</p>
                  <p className="text-xs text-foreground-muted">1.2K followers</p>
                </div>
              </div>
              <button className="text-xs font-semibold text-primary hover:text-primary-hover transition">Follow</button>
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}
