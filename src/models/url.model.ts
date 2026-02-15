export interface UrlRow {
    id: number;
    url: string;
    code: string;
    click_count: number;
    created_at: Date;
}

export interface UrlAnalyticsRow {
    id: number;
    url_id: number;
    ip_address: string | null;
    user_agent: string | null;
    referer: string | null;
    created_at: Date;
}
