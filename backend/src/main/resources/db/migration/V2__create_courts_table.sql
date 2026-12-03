CREATE TABLE courts (
    id UUID PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    location VARCHAR(150) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO courts (
    id,
    name,
    location,
    slug
)
VALUES
(
    '11111111-1111-1111-1111-111111111111',
    'Court 1',
    'SDSU Aztec Recreation Center',
    'sdsu-arc-1'
),
(
    '22222222-2222-2222-2222-222222222222',
    'Court 2',
    'SDSU Aztec Recreation Center',
    'sdsu-arc-2'
),
(
    '33333333-3333-3333-3333-333333333333',
    'Court 3',
    'SDSU Aztec Recreation Center',
    'sdsu-arc-3'
),
(
    '44444444-4444-4444-4444-444444444444',
    'Court 4',
    'SDSU Aztec Recreation Center',
    'sdsu-arc-4'
);