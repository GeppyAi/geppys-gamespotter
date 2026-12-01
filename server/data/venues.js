/**
 * Comprehensive Professional Sports Venues Database
 * Used for EXIF GPS matching (Haversine distance) and stadium name / alias matching.
 * Each venue includes leagues, home teams, coordinates, and UTC offset (standard/typical).
 */
export const VENUES = [
  // ==================== MLB (30 Ballparks) ====================
  { name: 'Dodger Stadium', city: 'Los Angeles, CA', lat: 34.0739, lng: -118.2400, leagues: ['mlb'], teams: ['Los Angeles Dodgers', 'Dodgers', 'LAD'], aliases: ['Chavez Ravine'] },
  { name: 'Yankee Stadium', city: 'Bronx, NY', lat: 40.8296, lng: -73.9262, leagues: ['mlb', 'mls'], teams: ['New York Yankees', 'Yankees', 'NYY', 'New York City FC'], aliases: ['The Bronx'] },
  { name: 'Fenway Park', city: 'Boston, MA', lat: 42.3467, lng: -71.0972, leagues: ['mlb'], teams: ['Boston Red Sox', 'Red Sox', 'BOS'], aliases: ['Fenway'] },
  { name: 'Wrigley Field', city: 'Chicago, IL', lat: 41.9484, lng: -87.6553, leagues: ['mlb'], teams: ['Chicago Cubs', 'Cubs', 'CHC'], aliases: ['Wrigley', 'Friendly Confines'] },
  { name: 'Oracle Park', city: 'San Francisco, CA', lat: 37.7786, lng: -122.3893, leagues: ['mlb'], teams: ['San Francisco Giants', 'Giants', 'SF'], aliases: ['AT&T Park', 'Pac Bell Park'] },
  { name: 'Citi Field', city: 'Queens, NY', lat: 40.7571, lng: -73.8458, leagues: ['mlb'], teams: ['New York Mets', 'Mets', 'NYM'], aliases: ['Flushing'] },
  { name: 'Citizens Bank Park', city: 'Philadelphia, PA', lat: 39.9061, lng: -75.1665, leagues: ['mlb'], teams: ['Philadelphia Phillies', 'Phillies', 'PHI'], aliases: ['CBP'] },
  { name: 'Petco Park', city: 'San Diego, CA', lat: 32.7076, lng: -117.1570, leagues: ['mlb'], teams: ['San Diego Padres', 'Padres', 'SD'], aliases: ['Petco'] },
  { name: 'Truist Park', city: 'Atlanta, GA', lat: 33.8908, lng: -84.4678, leagues: ['mlb'], teams: ['Atlanta Braves', 'Braves', 'ATL'], aliases: ['SunTrust Park'] },
  { name: 'Daikin Park', city: 'Houston, TX', lat: 29.7573, lng: -95.3555, leagues: ['mlb'], teams: ['Houston Astros', 'Astros', 'HOU'], aliases: ['Minute Maid Park'] },
  { name: 'Globe Life Field', city: 'Arlington, TX', lat: 32.7473, lng: -97.0842, leagues: ['mlb'], teams: ['Texas Rangers', 'Rangers', 'TEX'], aliases: ['Globe Life'] },
  { name: 'T-Mobile Park', city: 'Seattle, WA', lat: 47.5914, lng: -122.3325, leagues: ['mlb'], teams: ['Seattle Mariners', 'Mariners', 'SEA'], aliases: ['Safeco Field'] },
  { name: 'Coors Field', city: 'Denver, CO', lat: 39.7559, lng: -104.9942, leagues: ['mlb'], teams: ['Colorado Rockies', 'Rockies', 'COL'], aliases: ['Coors'] },
  { name: 'Chase Field', city: 'Phoenix, AZ', lat: 33.4455, lng: -112.0667, leagues: ['mlb'], teams: ['Arizona Diamondbacks', 'Diamondbacks', 'ARI'], aliases: ['Bank One Ballpark'] },
  { name: 'Busch Stadium', city: 'St. Louis, MO', lat: 38.6226, lng: -90.1928, leagues: ['mlb'], teams: ['St. Louis Cardinals', 'Cardinals', 'STL'], aliases: ['Busch'] },
  { name: 'PNC Park', city: 'Pittsburgh, PA', lat: 40.4469, lng: -80.0057, leagues: ['mlb'], teams: ['Pittsburgh Pirates', 'Pirates', 'PIT'], aliases: ['PNC'] },
  { name: 'Great American Ball Park', city: 'Cincinnati, OH', lat: 39.0979, lng: -84.5082, leagues: ['mlb'], teams: ['Cincinnati Reds', 'Reds', 'CIN'], aliases: ['GABP'] },
  { name: 'American Family Field', city: 'Milwaukee, WI', lat: 43.0280, lng: -87.9712, leagues: ['mlb'], teams: ['Milwaukee Brewers', 'Brewers', 'MIL'], aliases: ['Miller Park'] },
  { name: 'Target Field', city: 'Minneapolis, MN', lat: 44.9817, lng: -93.2776, leagues: ['mlb'], teams: ['Minnesota Twins', 'Twins', 'MIN'], aliases: [] },
  { name: 'Kauffman Stadium', city: 'Kansas City, MO', lat: 39.0517, lng: -94.4803, leagues: ['mlb'], teams: ['Kansas City Royals', 'Royals', 'KC'], aliases: ['The K'] },
  { name: 'Comerica Park', city: 'Detroit, MI', lat: 42.3390, lng: -83.0485, leagues: ['mlb'], teams: ['Detroit Tigers', 'Tigers', 'DET'], aliases: [] },
  { name: 'Progressive Field', city: 'Cleveland, OH', lat: 41.4962, lng: -81.6852, leagues: ['mlb'], teams: ['Cleveland Guardians', 'Guardians', 'CLE'], aliases: ['Jacobs Field'] },
  { name: 'Rate Field', city: 'Chicago, IL', lat: 41.8299, lng: -87.6338, leagues: ['mlb'], teams: ['Chicago White Sox', 'White Sox', 'CHW'], aliases: ['Guaranteed Rate Field', 'Comiskey Park'] },
  { name: 'Oriole Park at Camden Yards', city: 'Baltimore, MD', lat: 39.2838, lng: -76.6217, leagues: ['mlb'], teams: ['Baltimore Orioles', 'Orioles', 'BAL'], aliases: ['Camden Yards'] },
  { name: 'Nationals Park', city: 'Washington, DC', lat: 38.8730, lng: -77.0074, leagues: ['mlb'], teams: ['Washington Nationals', 'Nationals', 'WSH'], aliases: ['Nats Park'] },
  { name: 'Rogers Centre', city: 'Toronto, ON', lat: 43.6414, lng: -79.3894, leagues: ['mlb'], teams: ['Toronto Blue Jays', 'Blue Jays', 'TOR'], aliases: ['SkyDome'] },
  { name: 'loanDepot park', city: 'Miami, FL', lat: 25.7781, lng: -80.2197, leagues: ['mlb'], teams: ['Miami Marlins', 'Marlins', 'MIA'], aliases: ['Marlins Park'] },
  { name: 'Tropicana Field', city: 'St. Petersburg, FL', lat: 27.7682, lng: -82.6534, leagues: ['mlb'], teams: ['Tampa Bay Rays', 'Rays', 'TB'], aliases: ['The Trop'] },
  { name: 'Angel Stadium', city: 'Anaheim, CA', lat: 33.8003, lng: -117.8827, leagues: ['mlb'], teams: ['Los Angeles Angels', 'Angels', 'LAA'], aliases: ['The Big A'] },
  { name: 'Sutter Health Park', city: 'West Sacramento, CA', lat: 38.5804, lng: -121.5138, leagues: ['mlb'], teams: ['Athletics', 'Oakland Athletics', 'ATH', 'OAK'], aliases: ['Oakland Coliseum'] },
  { name: 'Oakland Coliseum', city: 'Oakland, CA', lat: 37.7516, lng: -122.2005, leagues: ['mlb'], teams: ['Oakland Athletics', 'Athletics', 'OAK'], aliases: ['RingCentral Coliseum'] },

  // ==================== NBA & NHL Arenas ====================
  { name: 'TD Garden', city: 'Boston, MA', lat: 42.3662, lng: -71.0621, leagues: ['nba', 'nhl'], teams: ['Boston Celtics', 'Celtics', 'BOS', 'Boston Bruins', 'Bruins'], aliases: ['Boston Garden', 'The Garden'] },
  { name: 'Madison Square Garden', city: 'New York, NY', lat: 40.7505, lng: -73.9934, leagues: ['nba', 'nhl'], teams: ['New York Knicks', 'Knicks', 'NYK', 'New York Rangers', 'Rangers', 'NYR'], aliases: ['MSG', 'The Garden'] },
  { name: 'Crypto.com Arena', city: 'Los Angeles, CA', lat: 34.0430, lng: -118.2673, leagues: ['nba', 'nhl', 'wnba'], teams: ['Los Angeles Lakers', 'Lakers', 'LAL', 'Los Angeles Kings', 'Kings', 'LA Clippers', 'Los Angeles Sparks'], aliases: ['Staples Center'] },
  { name: 'Intuit Dome', city: 'Inglewood, CA', lat: 33.9447, lng: -118.3426, leagues: ['nba'], teams: ['LA Clippers', 'Clippers', 'LAC'], aliases: [] },
  { name: 'Chase Center', city: 'San Francisco, CA', lat: 37.7680, lng: -122.3877, leagues: ['nba', 'wnba'], teams: ['Golden State Warriors', 'Warriors', 'GSW', 'Golden State Valkyries'], aliases: [] },
  { name: 'United Center', city: 'Chicago, IL', lat: 41.8807, lng: -87.6742, leagues: ['nba', 'nhl'], teams: ['Chicago Bulls', 'Bulls', 'CHI', 'Chicago Blackhawks', 'Blackhawks'], aliases: ['The Madhouse on Madison'] },
  { name: 'American Airlines Center', city: 'Dallas, TX', lat: 32.7905, lng: -96.8103, leagues: ['nba', 'nhl'], teams: ['Dallas Mavericks', 'Mavericks', 'DAL', 'Dallas Stars', 'Stars'], aliases: ['AAC'] },
  { name: 'Ball Arena', city: 'Denver, CO', lat: 39.7487, lng: -105.0077, leagues: ['nba', 'nhl'], teams: ['Denver Nuggets', 'Nuggets', 'DEN', 'Colorado Avalanche', 'Avalanche'], aliases: ['Pepsi Center'] },
  { name: 'Wells Fargo Center', city: 'Philadelphia, PA', lat: 39.9012, lng: -75.1720, leagues: ['nba', 'nhl'], teams: ['Philadelphia 76ers', '76ers', 'Sixers', 'PHI', 'Philadelphia Flyers', 'Flyers'], aliases: [] },
  { name: 'Scotiabank Arena', city: 'Toronto, ON', lat: 43.6435, lng: -79.3791, leagues: ['nba', 'nhl'], teams: ['Toronto Raptors', 'Raptors', 'TOR', 'Toronto Maple Leafs', 'Maple Leafs'], aliases: ['Air Canada Centre'] },
  { name: 'Barclays Center', city: 'Brooklyn, NY', lat: 40.6826, lng: -73.9754, leagues: ['nba', 'wnba'], teams: ['Brooklyn Nets', 'Nets', 'BKN', 'New York Liberty'], aliases: [] },
  { name: 'Kaseya Center', city: 'Miami, FL', lat: 25.7814, lng: -80.1870, leagues: ['nba'], teams: ['Miami Heat', 'Heat', 'MIA'], aliases: ['FTX Arena', 'American Airlines Arena'] },
  { name: 'Fiserv Forum', city: 'Milwaukee, WI', lat: 43.0451, lng: -87.9172, leagues: ['nba'], teams: ['Milwaukee Bucks', 'Bucks', 'MIL'], aliases: [] },
  { name: 'Paycom Center', city: 'Oklahoma City, OK', lat: 35.4634, lng: -97.5151, leagues: ['nba'], teams: ['Oklahoma City Thunder', 'Thunder', 'OKC'], aliases: ['Chesapeake Energy Arena'] },
  { name: 'Target Center', city: 'Minneapolis, MN', lat: 44.9795, lng: -93.2761, leagues: ['nba', 'wnba'], teams: ['Minnesota Timberwolves', 'Timberwolves', 'MIN', 'Minnesota Lynx'], aliases: [] },
  { name: 'Rocket Arena', city: 'Cleveland, OH', lat: 41.4965, lng: -81.6882, leagues: ['nba'], teams: ['Cleveland Cavaliers', 'Cavaliers', 'Cavs', 'CLE'], aliases: ['Rocket Mortgage FieldHouse', 'Quicken Loans Arena'] },
  { name: 'Gainbridge Fieldhouse', city: 'Indianapolis, IN', lat: 39.7640, lng: -86.1555, leagues: ['nba', 'wnba'], teams: ['Indiana Pacers', 'Pacers', 'IND', 'Indiana Fever'], aliases: ['Bankers Life Fieldhouse'] },
  { name: 'Footprint Center', city: 'Phoenix, AZ', lat: 33.4457, lng: -112.0712, leagues: ['nba', 'wnba'], teams: ['Phoenix Suns', 'Suns', 'PHX', 'Phoenix Mercury'], aliases: ['PHX Arena', 'Talking Stick Resort Arena'] },
  { name: 'Golden 1 Center', city: 'Sacramento, CA', lat: 38.5802, lng: -121.4997, leagues: ['nba'], teams: ['Sacramento Kings', 'Kings', 'SAC'], aliases: [] },
  { name: 'Moda Center', city: 'Portland, OR', lat: 45.5316, lng: -122.6668, leagues: ['nba'], teams: ['Portland Trail Blazers', 'Trail Blazers', 'POR'], aliases: ['Rose Garden'] },
  { name: 'Delta Center', city: 'Salt Lake City, UT', lat: 40.7683, lng: -111.9011, leagues: ['nba', 'nhl'], teams: ['Utah Jazz', 'Jazz', 'UTA', 'Utah Hockey Club'], aliases: ['Vivint Arena'] },
  { name: 'Frost Bank Center', city: 'San Antonio, TX', lat: 29.4270, lng: -98.4375, leagues: ['nba'], teams: ['San Antonio Spurs', 'Spurs', 'SAS'], aliases: ['AT&T Center'] },
  { name: 'Toyota Center', city: 'Houston, TX', lat: 29.7508, lng: -95.3621, leagues: ['nba'], teams: ['Houston Rockets', 'Rockets', 'HOU'], aliases: [] },
  { name: 'Smoothie King Center', city: 'New Orleans, LA', lat: 29.9490, lng: -90.0821, leagues: ['nba'], teams: ['New Orleans Pelicans', 'Pelicans', 'NOP'], aliases: [] },
  { name: 'FedExForum', city: 'Memphis, TN', lat: 35.1382, lng: -90.0506, leagues: ['nba'], teams: ['Memphis Grizzlies', 'Grizzlies', 'MEM'], aliases: [] },
  { name: 'State Farm Arena', city: 'Atlanta, GA', lat: 33.7573, lng: -84.3963, leagues: ['nba'], teams: ['Atlanta Hawks', 'Hawks', 'ATL'], aliases: ['Philips Arena'] },
  { name: 'Kia Center', city: 'Orlando, FL', lat: 28.5392, lng: -81.3839, leagues: ['nba'], teams: ['Orlando Magic', 'Magic', 'ORL'], aliases: ['Amway Center'] },
  { name: 'Spectrum Center', city: 'Charlotte, NC', lat: 35.2251, lng: -80.8392, leagues: ['nba'], teams: ['Charlotte Hornets', 'Hornets', 'CHA'], aliases: [] },
  { name: 'Capital One Arena', city: 'Washington, DC', lat: 38.8981, lng: -77.0209, leagues: ['nba', 'nhl'], teams: ['Washington Wizards', 'Wizards', 'WAS', 'Washington Capitals', 'Capitals'], aliases: ['Verizon Center'] },
  { name: 'Little Caesars Arena', city: 'Detroit, MI', lat: 42.3410, lng: -83.0553, leagues: ['nba', 'nhl'], teams: ['Detroit Pistons', 'Pistons', 'DET', 'Detroit Red Wings', 'Red Wings'], aliases: ['LCA'] },

  // ==================== NHL Dedicated Arenas ====================
  { name: 'Amerant Bank Arena', city: 'Sunrise, FL', lat: 26.1584, lng: -80.3256, leagues: ['nhl'], teams: ['Florida Panthers', 'Panthers', 'FLA'], aliases: ['FLA Live Arena', 'BB&T Center'] },
  { name: 'Rogers Place', city: 'Edmonton, AB', lat: 53.5469, lng: -113.4979, leagues: ['nhl'], teams: ['Edmonton Oilers', 'Oilers', 'EDM'], aliases: [] },
  { name: 'Amalie Arena', city: 'Tampa, FL', lat: 27.9427, lng: -82.4519, leagues: ['nhl'], teams: ['Tampa Bay Lightning', 'Lightning', 'TBL'], aliases: [] },
  { name: 'T-Mobile Arena', city: 'Las Vegas, NV', lat: 36.1029, lng: -115.1785, leagues: ['nhl'], teams: ['Vegas Golden Knights', 'Golden Knights', 'VGK'], aliases: ['The Fortress'] },
  { name: 'Bell Centre', city: 'Montreal, QC', lat: 45.4961, lng: -73.5693, leagues: ['nhl'], teams: ['Montreal Canadiens', 'Canadiens', 'MTL'], aliases: ['Centre Bell'] },
  { name: 'Rogers Arena', city: 'Vancouver, BC', lat: 49.2778, lng: -123.1088, leagues: ['nhl'], teams: ['Vancouver Canucks', 'Canucks', 'VAN'], aliases: [] },
  { name: 'Climate Pledge Arena', city: 'Seattle, WA', lat: 47.6221, lng: -122.3540, leagues: ['nhl', 'wnba'], teams: ['Seattle Kraken', 'Kraken', 'SEA', 'Seattle Storm'], aliases: [] },
  { name: 'PPG Paints Arena', city: 'Pittsburgh, PA', lat: 40.4395, lng: -79.9892, leagues: ['nhl'], teams: ['Pittsburgh Penguins', 'Penguins', 'PIT'], aliases: [] },
  { name: 'Enterprise Center', city: 'St. Louis, MO', lat: 38.6268, lng: -90.2026, leagues: ['nhl'], teams: ['St. Louis Blues', 'Blues', 'STL'], aliases: [] },
  { name: 'Bridgestone Arena', city: 'Nashville, TN', lat: 36.1592, lng: -86.7785, leagues: ['nhl'], teams: ['Nashville Predators', 'Predators', 'NSH'], aliases: [] },
  { name: 'Lenovo Center', city: 'Raleigh, NC', lat: 35.8033, lng: -78.7219, leagues: ['nhl'], teams: ['Carolina Hurricanes', 'Hurricanes', 'CAR'], aliases: ['PNC Arena'] },
  { name: 'Prudential Center', city: 'Newark, NJ', lat: 40.7336, lng: -74.1711, leagues: ['nhl'], teams: ['New Jersey Devils', 'Devils', 'NJD'], aliases: ['The Rock'] },
  { name: 'UBS Arena', city: 'Elmont, NY', lat: 40.7118, lng: -73.7260, leagues: ['nhl'], teams: ['New York Islanders', 'Islanders', 'NYI'], aliases: [] },
  { name: 'Xcel Energy Center', city: 'St. Paul, MN', lat: 44.9448, lng: -93.1011, leagues: ['nhl'], teams: ['Minnesota Wild', 'Wild', 'MIN'], aliases: [] },
  { name: 'KeyBank Center', city: 'Buffalo, NY', lat: 42.8750, lng: -78.8764, leagues: ['nhl'], teams: ['Buffalo Sabres', 'Sabres', 'BUF'], aliases: [] },
  { name: 'Nationwide Arena', city: 'Columbus, OH', lat: 39.9693, lng: -83.0061, leagues: ['nhl'], teams: ['Columbus Blue Jackets', 'Blue Jackets', 'CBJ'], aliases: [] },
  { name: 'SAP Center', city: 'San Jose, CA', lat: 37.3328, lng: -121.9012, leagues: ['nhl'], teams: ['San Jose Sharks', 'Sharks', 'SJS'], aliases: ['Shark Tank'] },
  { name: 'Honda Center', city: 'Anaheim, CA', lat: 33.8078, lng: -117.8765, leagues: ['nhl'], teams: ['Anaheim Ducks', 'Ducks', 'ANA'], aliases: [] },
  { name: 'Canada Life Centre', city: 'Winnipeg, MB', lat: 49.8928, lng: -97.1436, leagues: ['nhl'], teams: ['Winnipeg Jets', 'Jets', 'WPG'], aliases: [] },
  { name: 'Scotiabank Saddledome', city: 'Calgary, AB', lat: 51.0374, lng: -114.0519, leagues: ['nhl'], teams: ['Calgary Flames', 'Flames', 'CGY'], aliases: ['Saddledome'] },
  { name: 'Canadian Tire Centre', city: 'Ottawa, ON', lat: 45.2969, lng: -75.9272, leagues: ['nhl'], teams: ['Ottawa Senators', 'Senators', 'OTT'], aliases: [] },

  // ==================== NFL Stadiums (30) ====================
  { name: 'Caesars Superdome', city: 'New Orleans, LA', lat: 29.9511, lng: -90.0812, leagues: ['nfl'], teams: ['New Orleans Saints', 'Saints', 'NO'], aliases: ['Superdome', 'Mercedes-Benz Superdome'] },
  { name: 'SoFi Stadium', city: 'Inglewood, CA', lat: 33.9535, lng: -118.3392, leagues: ['nfl'], teams: ['Los Angeles Rams', 'Rams', 'LAR', 'Los Angeles Chargers', 'Chargers', 'LAC'], aliases: ['SoFi'] },
  { name: 'AT&T Stadium', city: 'Arlington, TX', lat: 32.7473, lng: -97.0945, leagues: ['nfl'], teams: ['Dallas Cowboys', 'Cowboys', 'DAL'], aliases: ['Jerry World'] },
  { name: 'MetLife Stadium', city: 'East Rutherford, NJ', lat: 40.8128, lng: -74.0742, leagues: ['nfl'], teams: ['New York Giants', 'Giants', 'NYG', 'New York Jets', 'Jets', 'NYJ'], aliases: ['MetLife'] },
  { name: 'Arrowhead Stadium', city: 'Kansas City, MO', lat: 39.0489, lng: -94.4839, leagues: ['nfl'], teams: ['Kansas City Chiefs', 'Chiefs', 'KC'], aliases: ['GEHA Field at Arrowhead Stadium'] },
  { name: 'Lincoln Financial Field', city: 'Philadelphia, PA', lat: 39.9008, lng: -75.1675, leagues: ['nfl'], teams: ['Philadelphia Eagles', 'Eagles', 'PHI'], aliases: ['The Linc'] },
  { name: 'Lambeau Field', city: 'Green Bay, WI', lat: 44.5013, lng: -88.0622, leagues: ['nfl'], teams: ['Green Bay Packers', 'Packers', 'GB'], aliases: ['Lambeau'] },
  { name: 'Levi\'s Stadium', city: 'Santa Clara, CA', lat: 37.4033, lng: -121.9694, leagues: ['nfl'], teams: ['San Francisco 49ers', '49ers', 'SF'], aliases: ['Levis Stadium'] },
  { name: 'Allegiant Stadium', city: 'Las Vegas, NV', lat: 36.0909, lng: -115.1833, leagues: ['nfl'], teams: ['Las Vegas Raiders', 'Raiders', 'LV'], aliases: ['Death Star'] },
  { name: 'Gillette Stadium', city: 'Foxborough, MA', lat: 42.0909, lng: -71.2643, leagues: ['nfl', 'mls'], teams: ['New England Patriots', 'Patriots', 'NE', 'New England Revolution'], aliases: [] },
  { name: 'Lumen Field', city: 'Seattle, WA', lat: 47.5952, lng: -122.3316, leagues: ['nfl', 'mls'], teams: ['Seattle Seahawks', 'Seahawks', 'SEA', 'Seattle Sounders'], aliases: ['CenturyLink Field'] },
  { name: 'Hard Rock Stadium', city: 'Miami Gardens, FL', lat: 25.9580, lng: -80.2389, leagues: ['nfl'], teams: ['Miami Dolphins', 'Dolphins', 'MIA'], aliases: [] },
  { name: 'Mercedes-Benz Stadium', city: 'Atlanta, GA', lat: 33.7554, lng: -84.4010, leagues: ['nfl', 'mls'], teams: ['Atlanta Falcons', 'Falcons', 'ATL', 'Atlanta United'], aliases: ['MBS'] },
  { name: 'Soldier Field', city: 'Chicago, IL', lat: 41.8623, lng: -87.6167, leagues: ['nfl', 'mls'], teams: ['Chicago Bears', 'Bears', 'CHI', 'Chicago Fire'], aliases: [] },
  { name: 'Ford Field', city: 'Detroit, MI', lat: 42.3400, lng: -83.0456, leagues: ['nfl'], teams: ['Detroit Lions', 'Lions', 'DET'], aliases: [] },
  { name: 'U.S. Bank Stadium', city: 'Minneapolis, MN', lat: 44.9736, lng: -93.2575, leagues: ['nfl'], teams: ['Minnesota Vikings', 'Vikings', 'MIN'], aliases: ['US Bank Stadium'] },
  { name: 'Highmark Stadium', city: 'Orchard Park, NY', lat: 42.7738, lng: -78.7870, leagues: ['nfl'], teams: ['Buffalo Bills', 'Bills', 'BUF'], aliases: ['Rich Stadium', 'Ralph Wilson Stadium'] },
  { name: 'M&T Bank Stadium', city: 'Baltimore, MD', lat: 39.2780, lng: -76.6227, leagues: ['nfl'], teams: ['Baltimore Ravens', 'Ravens', 'BAL'], aliases: [] },
  { name: 'Acrisure Stadium', city: 'Pittsburgh, PA', lat: 40.4468, lng: -80.0158, leagues: ['nfl'], teams: ['Pittsburgh Steelers', 'Steelers', 'PIT'], aliases: ['Heinz Field'] },
  { name: 'Paycor Stadium', city: 'Cincinnati, OH', lat: 39.0955, lng: -84.5161, leagues: ['nfl'], teams: ['Cincinnati Bengals', 'Bengals', 'CIN'], aliases: ['Paul Brown Stadium'] },
  { name: 'Huntington Bank Field', city: 'Cleveland, OH', lat: 41.5061, lng: -81.6995, leagues: ['nfl'], teams: ['Cleveland Browns', 'Browns', 'CLE'], aliases: ['Cleveland Browns Stadium', 'FirstEnergy Stadium'] },
  { name: 'Empower Field at Mile High', city: 'Denver, CO', lat: 39.7439, lng: -105.0201, leagues: ['nfl'], teams: ['Denver Broncos', 'Broncos', 'DEN'], aliases: ['Mile High'] },
  { name: 'State Farm Stadium', city: 'Glendale, AZ', lat: 33.5276, lng: -112.2626, leagues: ['nfl'], teams: ['Arizona Cardinals', 'Cardinals', 'ARI'], aliases: ['University of Phoenix Stadium'] },
  { name: 'NRG Stadium', city: 'Houston, TX', lat: 29.6847, lng: -95.4107, leagues: ['nfl'], teams: ['Houston Texans', 'Texans', 'HOU'], aliases: [] },
  { name: 'Lucas Oil Stadium', city: 'Indianapolis, IN', lat: 39.7601, lng: -86.1639, leagues: ['nfl'], teams: ['Indianapolis Colts', 'Colts', 'IND'], aliases: [] },
  { name: 'Raymond James Stadium', city: 'Tampa, FL', lat: 27.9759, lng: -82.5033, leagues: ['nfl'], teams: ['Tampa Bay Buccaneers', 'Buccaneers', 'TB'], aliases: ['Ray Jay'] },
  { name: 'Bank of America Stadium', city: 'Charlotte, NC', lat: 35.2258, lng: -80.8528, leagues: ['nfl', 'mls'], teams: ['Carolina Panthers', 'Panthers', 'CAR', 'Charlotte FC'], aliases: [] },
  { name: 'EverBank Stadium', city: 'Jacksonville, FL', lat: 30.3239, lng: -81.6373, leagues: ['nfl'], teams: ['Jacksonville Jaguars', 'Jaguars', 'JAX'], aliases: ['TIAA Bank Field'] },
  { name: 'Nissan Stadium', city: 'Nashville, TN', lat: 36.1665, lng: -86.7713, leagues: ['nfl'], teams: ['Tennessee Titans', 'Titans', 'TEN'], aliases: [] },
  { name: 'Northwest Stadium', city: 'Landover, MD', lat: 38.9076, lng: -76.8645, leagues: ['nfl'], teams: ['Washington Commanders', 'Commanders', 'WAS'], aliases: ['FedExField'] },

  // ==================== MLS & Premier League / Global Iconic Stadiums ====================
  { name: 'Chase Stadium', city: 'Fort Lauderdale, FL', lat: 26.1931, lng: -80.1611, leagues: ['mls'], teams: ['Inter Miami CF', 'Inter Miami', 'MIA'], aliases: ['DRV PNK Stadium'] },
  { name: 'BMO Stadium', city: 'Los Angeles, CA', lat: 34.0128, lng: -118.2845, leagues: ['mls'], teams: ['LAFC', 'Los Angeles FC'], aliases: ['Banc of California Stadium'] },
  { name: 'Dignity Health Sports Park', city: 'Carson, CA', lat: 33.8644, lng: -118.2611, leagues: ['mls'], teams: ['LA Galaxy'], aliases: ['StubHub Center'] },
  { name: 'Q2 Stadium', city: 'Austin, TX', lat: 30.3877, lng: -97.7195, leagues: ['mls'], teams: ['Austin FC'], aliases: [] },
  { name: 'TQL Stadium', city: 'Cincinnati, OH', lat: 39.1114, lng: -84.5222, leagues: ['mls'], teams: ['FC Cincinnati'], aliases: [] },
  { name: 'Lower.com Field', city: 'Columbus, OH', lat: 39.9685, lng: -83.0171, leagues: ['mls'], teams: ['Columbus Crew'], aliases: [] },
  { name: 'Providence Park', city: 'Portland, OR', lat: 45.5216, lng: -122.6918, leagues: ['mls'], teams: ['Portland Timbers'], aliases: [] },
  { name: 'Stamford Bridge', city: 'London, UK', lat: 51.4817, lng: -0.1910, leagues: ['eng.1'], teams: ['Chelsea'], aliases: [] },
  { name: 'Emirates Stadium', city: 'London, UK', lat: 51.5549, lng: -0.1084, leagues: ['eng.1'], teams: ['Arsenal'], aliases: [] },
  { name: 'Anfield', city: 'Liverpool, UK', lat: 53.4308, lng: -2.9608, leagues: ['eng.1'], teams: ['Liverpool'], aliases: [] },
  { name: 'Old Trafford', city: 'Manchester, UK', lat: 53.4631, lng: -2.2913, leagues: ['eng.1'], teams: ['Manchester United'], aliases: [] },
  { name: 'Etihad Stadium', city: 'Manchester, UK', lat: 53.4831, lng: -2.2004, leagues: ['eng.1'], teams: ['Manchester City'], aliases: [] },
  { name: 'Tottenham Hotspur Stadium', city: 'London, UK', lat: 51.6042, lng: -0.0662, leagues: ['eng.1'], teams: ['Tottenham Hotspur', 'Tottenham'], aliases: [] },
  { name: 'Wembley Stadium', city: 'London, UK', lat: 51.5560, lng: -0.2795, leagues: ['eng.1', 'nfl'], teams: ['England'], aliases: ['Wembley'] },
];

/**
 * Haversine distance in kilometers between two GPS points.
 */
export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Find closest matching venues within maxDistanceKm (default 2.5km).
 */
export function findVenuesByGPS(lat, lng, maxDistanceKm = 2.5) {
  if (typeof lat !== 'number' || typeof lng !== 'number' || Number.isNaN(lat) || Number.isNaN(lng)) {
    return [];
  }
  return VENUES.map((venue) => ({
    ...venue,
    distanceKm: Number(haversineKm(lat, lng, venue.lat, venue.lng).toFixed(3)),
  }))
    .filter((v) => v.distanceKm <= maxDistanceKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

/**
 * Find venues matching a stadium name or alias string.
 */
export function findVenueByName(query) {
  if (!query) return null;
  const q = query.toLowerCase().trim();
  return (
    VENUES.find(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        q.includes(v.name.toLowerCase()) ||
        v.aliases.some((a) => a.toLowerCase().includes(q) || q.includes(a.toLowerCase()))
    ) || null
  );
}
